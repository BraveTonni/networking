import sys
import time

from sqlalchemy import create_engine, text

from app.core.config import get_settings


def wait_for_db(max_attempts: int = 30, delay: float = 2.0) -> None:
    engine = create_engine(get_settings().database_url, pool_pre_ping=True)
    last_error: Exception | None = None
    for _ in range(max_attempts):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            engine.dispose()
            return
        except Exception as error:
            last_error = error
            time.sleep(delay)
    engine.dispose()
    if last_error is not None:
        raise last_error


if __name__ == "__main__":
    wait_for_db()
    sys.exit(0)
