
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Train the model inside the Docker image
RUN python train.py

ENV PYTHONUNBUFFERED=1
ENV MODEL_VERSION=v1
ENV PREDICTION_LOG=stdout

EXPOSE 8000

USER nobody

CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
