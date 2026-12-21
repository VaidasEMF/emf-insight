
import os
import json
import urllib.request
import urllib.error


class EmailServiceError(Exception):
    """Raised when an email cannot be delivered."""


def send_email(
    to_email: str,
    subject: str,
    text_content: str,
) -> None:
    """
    Send a plain-text email through the configured email provider.
    Current provider: Brevo.
    """

    brevo_api_key = os.getenv("BREVO_API_KEY")

    if not brevo_api_key:
        raise EmailServiceError(
            "Email service is not configured."
        )

    payload = {
        "sender": {
            "name": "EMF Insight",
            "email": "info@emfinsight.com",
        },
        "to": [
            {
                "email": to_email,
            }
        ],
        "subject": subject,
        "textContent": text_content,
    }

    request = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "api-key": brevo_api_key,
            "content-type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(
            request,
            timeout=15,
        ) as response:

            if response.status not in (200, 201):
                raise EmailServiceError(
                    f"Email provider returned status {response.status}."
                )

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode(
            "utf-8",
            errors="replace"
        )

        raise EmailServiceError(
            f"Email provider returned HTTP error {exc.code}: {error_body}"
        ) from exc

    except urllib.error.URLError as exc:
        raise EmailServiceError(
            "Could not connect to the email provider."
        ) from exc

    except TimeoutError as exc:
        raise EmailServiceError(
            "Email provider request timed out."
        ) from exc
