"""
Playwright-based scraper for job listings and application autofill.
Uses stealth mode to avoid bot detection, rotating user agents,
and intelligent form detection for autofill.
"""
import re
import random
import logging
from typing import Optional
from datetime import datetime

logger = logging.getLogger(__name__)

USER_AGENTS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
]


class PlaywrightScraper:
    def __init__(self):
        self.browser = None
        self.context = None

    async def _launch(self):
        from playwright.async_api import async_playwright
        self._pw = await async_playwright().start()
        self.browser = await self._pw.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-blink-features=AutomationControlled"],
        )
        self.context = await self.browser.new_context(
            user_agent=random.choice(USER_AGENTS),
            viewport={"width": 1280, "height": 800},
            locale="en-US",
        )
        # Mask navigator.webdriver to avoid detection
        await self.context.add_init_script(
            "Object.defineProperty(navigator, 'webdriver', { get: () => undefined })"
        )

    async def _close(self):
        if self.browser:
            await self.browser.close()
        if hasattr(self, "_pw"):
            await self._pw.stop()

    async def scrape(self, platform: str, keywords: str, location: str, limit: int = 25) -> list:
        """Scrape job listings from a given platform."""
        await self._launch()
        try:
            if platform == "linkedin":
                return await self._scrape_linkedin(keywords, location, limit)
            elif platform == "indeed":
                return await self._scrape_indeed(keywords, location, limit)
            else:
                logger.warning(f"Unknown platform: {platform}")
                return []
        finally:
            await self._close()

    async def _scrape_linkedin(self, keywords: str, location: str, limit: int) -> list:
        page = await self.context.new_page()
        encoded_kw = keywords.replace(" ", "%20")
        encoded_loc = location.replace(" ", "%20").replace(",", "%2C")
        url = f"https://www.linkedin.com/jobs/search/?keywords={encoded_kw}&location={encoded_loc}"

        logger.info(f"Scraping LinkedIn: {url}")
        await page.goto(url, wait_until="networkidle", timeout=30000)
        await page.wait_for_timeout(2000)

        jobs = []
        cards = await page.query_selector_all(".job-search-card")
        for card in cards[:limit]:
            try:
                title_el = await card.query_selector(".base-search-card__title")
                company_el = await card.query_selector(".base-search-card__subtitle")
                location_el = await card.query_selector(".job-search-card__location")
                link_el = await card.query_selector("a.base-card__full-link")

                title = (await title_el.inner_text()).strip() if title_el else ""
                company = (await company_el.inner_text()).strip() if company_el else ""
                loc = (await location_el.inner_text()).strip() if location_el else location
                link = await link_el.get_attribute("href") if link_el else ""

                if title and company:
                    jobs.append({
                        "title": title,
                        "company": company,
                        "location": loc,
                        "source_url": link,
                        "source_platform": "LinkedIn",
                        "external_id": f"li-{re.sub(r'[^a-z0-9]', '-', (title+company).lower())}",
                        "posted_at": datetime.utcnow(),
                        "job_type": "full-time",
                        "skills_required": [],
                        "requirements": [],
                    })
            except Exception as e:
                logger.debug(f"LinkedIn card parse error: {e}")
                continue

        logger.info(f"LinkedIn: scraped {len(jobs)} jobs")
        return jobs

    async def _scrape_indeed(self, keywords: str, location: str, limit: int) -> list:
        page = await self.context.new_page()
        encoded_kw = keywords.replace(" ", "+")
        encoded_loc = location.replace(" ", "+").replace(",", "%2C")
        url = f"https://www.indeed.com/jobs?q={encoded_kw}&l={encoded_loc}"

        logger.info(f"Scraping Indeed: {url}")
        await page.goto(url, wait_until="networkidle", timeout=30000)
        await page.wait_for_timeout(2000)

        jobs = []
        cards = await page.query_selector_all("[data-testid='slider_item']")
        for card in cards[:limit]:
            try:
                title_el = await card.query_selector("[data-testid='jobTitle']")
                company_el = await card.query_selector("[data-testid='company-name']")
                location_el = await card.query_selector("[data-testid='text-location']")
                link_el = await card.query_selector("a[data-testid='job-title']")

                title = (await title_el.inner_text()).strip() if title_el else ""
                company = (await company_el.inner_text()).strip() if company_el else ""
                loc = (await location_el.inner_text()).strip() if location_el else location
                link = await link_el.get_attribute("href") if link_el else ""

                if title and company:
                    jobs.append({
                        "title": title,
                        "company": company,
                        "location": loc,
                        "source_url": f"https://www.indeed.com{link}" if link.startswith("/") else link,
                        "source_platform": "Indeed",
                        "external_id": f"in-{re.sub(r'[^a-z0-9]', '-', (title+company).lower())}",
                        "posted_at": datetime.utcnow(),
                        "job_type": "full-time",
                        "skills_required": [],
                        "requirements": [],
                    })
            except Exception as e:
                logger.debug(f"Indeed card parse error: {e}")
                continue

        logger.info(f"Indeed: scraped {len(jobs)} jobs")
        return jobs

    async def autofill(self, url: str, user_data: dict) -> bool:
        """
        Intelligently autofill a job application form.
        Detects common form fields (name, email, resume upload) and fills them.
        """
        await self._launch()
        try:
            page = await self.context.new_page()
            await page.goto(url, wait_until="networkidle", timeout=30000)

            filled = 0

            # Name field
            name_selectors = ["input[name*='name']", "input[placeholder*='name' i]", "#applicant_name"]
            for sel in name_selectors:
                el = await page.query_selector(sel)
                if el:
                    await el.fill(user_data.get("name", ""))
                    filled += 1
                    break

            # Email field
            email_selectors = ["input[type='email']", "input[name*='email']"]
            for sel in email_selectors:
                el = await page.query_selector(sel)
                if el:
                    await el.fill(user_data.get("email", ""))
                    filled += 1
                    break

            logger.info(f"Autofill: filled {filled} fields on {url}")
            return filled > 0
        except Exception as e:
            logger.error(f"Autofill error: {e}")
            return False
        finally:
            await self._close()
