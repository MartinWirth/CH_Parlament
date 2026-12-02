from app.main import communication_emails


def test_published_parliamentary_email():
    rows = [
        {"PersonNumber": 1, "Address": "mailto:example@parl.ch"},
        {"PersonNumber": 2, "Address": "example@private.example"},
        {"PersonNumber": 3, "Address": "example@parl.ch?subject=test"},
        {"PersonNumber": 4, "Address": "https://parlament.ch"},
    ]
    assert communication_emails(rows) == {"1": "example@parl.ch"}
