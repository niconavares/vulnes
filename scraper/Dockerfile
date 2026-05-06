FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Default: run the scraper once (docker-compose will handle the cron schedule)
CMD ["python", "main.py"]
