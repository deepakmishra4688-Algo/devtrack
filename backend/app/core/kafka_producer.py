import os
import json
from kafka import KafkaProducer

KAFKA_SERVER = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:29092")

def send_task_event(event_type: str, task_data: dict):
    try:
        producer = KafkaProducer(
            bootstrap_servers=KAFKA_SERVER,
            value_serializer=lambda v: json.dumps(v).encode("utf-8"),
        )
        producer.send("task-events", {"event": event_type, "data": task_data})
        producer.flush()
        producer.close()
    except Exception as e:
        print(f"Kafka skipped: {e}")