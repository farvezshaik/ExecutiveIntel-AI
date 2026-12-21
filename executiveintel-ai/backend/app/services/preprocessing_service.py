"""Information Preprocessing, Normalization, Deduplication and Prioritization Service."""
import re
from typing import Any, Dict, List, Set
from urllib.parse import urlparse

from app.utils.helpers import sanitize_web_content


class PreprocessingService:
    @staticmethod
    def deduplicate_sources(sources: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Deduplicate sources based on normalized URL, domain, and title similarity.
        """
        seen_urls: Set[str] = set()
        seen_titles: Set[str] = set()
        deduped: List[Dict[str, Any]] = []

        for item in sources:
            url = item.get("url", "").strip().lower()
            # Normalize URL (strip tracking params and trailing slash)
            parsed = urlparse(url)
            normalized_url = f"{parsed.netloc}{parsed.path}".rstrip("/")

            title = item.get("title", "").strip().lower()
            normalized_title = re.sub(r"[^\w\s]", "", title)

            if normalized_url and normalized_url in seen_urls:
                continue
            if normalized_title and len(normalized_title) > 15 and normalized_title in seen_titles:
                continue

            if normalized_url:
                seen_urls.add(normalized_url)
            if normalized_title:
                seen_titles.add(normalized_title)

            # Sanitize content preview
            item["content_preview"] = sanitize_web_content(item.get("content_preview", ""))
            deduped.append(item)

        return deduped

    @staticmethod
    def prioritize_sources(
        sources: List[Dict[str, Any]],
        interests: List[str],
        companies: List[str],
        competitors: List[str]
    ) -> List[Dict[str, Any]]:
        """
        Rank and score sources by executive relevance.
        Matches keywords in titles, excerpts, and publishers.
        """
        interest_tokens = [t.lower() for t in (interests or [])]
        entity_tokens = [e.lower() for e in ((companies or []) + (competitors or []))]

        scored = []
        for src in sources:
            text = f"{src.get('title', '')} {src.get('content_preview', '')}".lower()
            score = 1.0

            # Match company / competitor entities (+2.0 points)
            for entity in entity_tokens:
                if entity in text:
                    score += 2.0

            # Match executive interest keywords (+1.5 points)
            for token in interest_tokens:
                if token in text:
                    score += 1.5

            # Boost verified publishers
            publisher = src.get("publisher", "").lower()
            if any(p in publisher for p in ["reuters", "bloomberg", "ft.com", "financial times", "wsj"]):
                score += 1.0

            src["relevance_score"] = round(score, 2)
            scored.append((score, src))

        # Sort descending by relevance score
        scored.sort(key=lambda x: x[0], reverse=True)
        return [item[1] for item in scored]
