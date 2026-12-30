import random
from pathlib import Path
import pandas as pd

TEMPLATES = {
    "Technical Support": [
        "App crashes on startup after the latest update",
        "API returns 500 internal server error on login",
        "Unable to sync data between mobile and web client",
        "Database connection timeout during peak hours",
    ],
    "Product Support": [
        "How do I configure custom roles in the dashboard",
        "Looking for documentation on webhook payloads",
        "Feature request for bulk CSV export",
        "Where can I find the audit log settings",
    ],
    "Customer Service": [
        "Need help updating the email on my account",
        "Please escalate my open case to a manager",
        "General inquiry about enterprise onboarding",
        "Cannot reach my assigned account representative",
    ],
    "IT Support": [
        "VPN disconnects every ten minutes on Windows",
        "Need SSO reset and MFA token re-enrollment",
        "Laptop firewall blocking internal staging server",
        "Requesting access permissions for shared drive",
    ],
    "Billing and Payments": [
        "Charged twice on my monthly credit card invoice",
        "Need updated GST invoice for last quarter",
        "Payment failed while renewing annual subscription",
        "Question about upgrading our team pricing tier",
    ],
    "Returns and Exchanges": [
        "Received damaged hardware unit and need a replacement",
        "How do I print a return shipping label",
        "Want to exchange size for the ordered accessory",
        "Refund for returned item has not arrived yet",
    ],
}

def main(out_path: str = "data/sample_tickets.csv", n_rows: int = 1200, seed: int = 42):
    rng = random.Random(seed)
    queues = list(TEMPLATES.keys())
    rows = []
    for i in range(n_rows):
        q = rng.choice(queues)
        text = rng.choice(TEMPLATES[q])
        rows.append({
            "ticket_id": f"TKT-{i+1:05d}",
            "subject": text.split(" ")[0] + " issue",
            "body": f"{text}. Reference ID {rng.randint(1000, 9999)}.",
            "queue": q,
        })
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    pd.DataFrame(rows).to_csv(out_path, index=False)
    print(f"Wrote {len(rows)} rows to {out_path}")

if __name__ == "__main__":
    main()
