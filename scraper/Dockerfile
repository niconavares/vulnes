FROM python:3.12-slim
RUN useradd --uid 1000 recogedor && install -d -o recogedor /datos
COPY main.py /app/main.py
USER recogedor
VOLUME /datos
CMD ["python", "-u", "/app/main.py"]
