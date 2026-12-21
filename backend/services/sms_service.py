
import os
import json
import urllib.request
import urllib.error


class SMSServiceError(Exception):
    """Raised when an SMS cannot be delivered."""


def send_sms(
    recipient: str,
    content: str,
) -> None:
    """
    Send a transactional SMS through Brevo.
    """

    brevo_api_key = os.getenv("BREVO_API_KEY")
    sender = os.getenv("BREVO_SMS_SENDER")

    if not brevo_api_key:
        raise SMSServiceError(
            "SMS service is not configured."
        )

    if not sender:
        raise SMSServiceError(
            "SMS sender is not configured."
        )

    if len(sender) > 11 or not sender.isalnum():
        raise SMSServiceError(
            "SMS sender must contain up to 11 letters or digits."
        )

    if not recipient.startswith("+"):
        raise SMSServiceError(
            "Recipient must use international phone format."
        )

    payload = {
        "sender": sender,
        "recipient": recipient,
        "content": content,
        "type": "transactional",
        "tag": "phone-verification",
    }

    request = urllib.request.Request(
        "https://api.brevo.com/v3/transactionalSMS/send",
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

            response_body = response.read().decode(
                "utf-8",
                errors="replace",
            )

            print(
                f"Brevo SMS API response: {response_body}"
            )

            if response.status not in (200, 201):
                raise SMSServiceError(
                    f"SMS provider returned status {response.status}."
                )

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode("utf-8", errors="replace")

        print(
            f"Brevo SMS HTTP error {exc.code}: {error_body}"
        )

        raise SMSServiceError(
            f"SMS provider returned HTTP error {exc.code}."
        ) from exc


    except urllib.error.URLError as exc:
        raise SMSServiceError(
            "Could not connect to the SMS provider."
        ) from exc

    except TimeoutError as exc:
        raise SMSServiceError(
            "SMS provider request timed out."
        ) from exc
