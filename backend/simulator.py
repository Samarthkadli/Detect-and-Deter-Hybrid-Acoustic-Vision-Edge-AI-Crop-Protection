#!/usr/bin/env python3
"""
Hardware-Ready Telemetry Simulator for:
"Detect and Deter: Hybrid Acoustic-Vision Edge AI with Ultrasonic Sound Emission"

Mimics ESP32-S3 (I2S Mic + int8 1D-CNN) and Raspberry Pi (Pi Camera v2 Vision Gate)
by posting standardized JSON payloads to POST /api/events.

Usage:
  python simulator.py --scenario A
  python simulator.py --scenario B
  python simulator.py --scenario C
  python simulator.py --scenario D
  python simulator.py --url http://localhost:5001 --scenario A
"""

import argparse
import json
import random
import sys
import time
from datetime import datetime, timezone
from typing import Any, Dict

import requests

DEFAULT_API_URL = "http://localhost:5001"


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def post_event(base_url: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    url = f"{base_url.rstrip('/')}/api/events"
    resp = requests.post(url, json=payload, timeout=10)
    resp.raise_for_status()
    data = resp.json()
    print(f"\n[POST {url}] -> HTTP {resp.status_code}")
    print("  Payload :", json.dumps(payload))
    if "fusion_decision" in data:
        print(
            f"  Decision: {data['fusion_decision']} | "
            f"Deterrent: {data['deterrent_action']} | "
            f"Mode: {data['adaptation_mode']} | "
            f"Event: {data['site_event']['event_id']} ({data['site_event']['outcome']})"
        )
    else:
        print("  Response:", json.dumps(data))
    return data


def scenario_a(base_url: str) -> None:
    print("=== Scenario A: Stray Dog Intrusion (Audio + Vision Agree -> Ultrasonic -> Leaves) ===")
    post_event(
        base_url,
        {
            "node_id": "Node-01-NorthField",
            "timestamp": now_iso(),
            "species": "dog",
            "audio_conf": 0.92,
            "vision_conf": 0.89,
            "pir_triggered": True,
            "latency_ms": 159,
            "edge_metrics": {
                "esp32_ram_kb": 14.8,
                "esp32_flash_kb": 52.4,
                "audio_ms": 51,
                "vision_ms": 108,
            },
        },
    )
    print("\nWaiting 3s while ultrasonic sweep (22–25 kHz) deters dog...")
    time.sleep(3.0)
    post_event(
        base_url,
        {
            "node_id": "Node-01-NorthField",
            "timestamp": now_iso(),
            "species": "dog",
            "animal_cleared": True,
        },
    )


def scenario_b(base_url: str) -> None:
    print("=== Scenario B: Persistent Bird Flock (Adapts at N=8s -> Birds Depart) ===")
    post_event(
        base_url,
        {
            "node_id": "Node-02-OrchardEast",
            "timestamp": now_iso(),
            "species": "bird",
            "audio_conf": 0.87,
            "vision_conf": 0.84,
            "pir_triggered": False,
            "latency_ms": 165,
            "edge_metrics": {
                "esp32_ram_kb": 14.8,
                "esp32_flash_kb": 52.4,
                "audio_ms": 54,
                "vision_ms": 111,
            },
        },
    )
    print("\nFlock still present... waiting 8.5s to trigger N=8s Habituation Escalation...")
    time.sleep(8.5)
    post_event(
        base_url,
        {
            "node_id": "Node-02-OrchardEast",
            "timestamp": now_iso(),
            "species": "bird",
            "audio_conf": 0.90,
            "vision_conf": 0.86,
            "pir_triggered": False,
            "latency_ms": 168,
            "edge_metrics": {
                "esp32_ram_kb": 14.8,
                "esp32_flash_kb": 52.4,
                "audio_ms": 55,
                "vision_ms": 113,
            },
        },
    )
    print("\nWaiting 3s after Frequency Shift deterrent -> birds departing...")
    time.sleep(3.0)
    post_event(
        base_url,
        {
            "node_id": "Node-02-OrchardEast",
            "timestamp": now_iso(),
            "species": "bird",
            "animal_cleared": True,
        },
    )


def scenario_c(base_url: str) -> None:
    print("=== Scenario C: Ambient Wind / Distant Bark (Audio Only -> False Alarm Suppressed) ===")
    post_event(
        base_url,
        {
            "node_id": "Node-03-GrainSilo",
            "timestamp": now_iso(),
            "species": "dog",
            "audio_conf": 0.81,
            "vision_conf": 0.22,
            "pir_triggered": False,
            "latency_ms": 148,
            "edge_metrics": {
                "esp32_ram_kb": 14.8,
                "esp32_flash_kb": 52.4,
                "audio_ms": 50,
                "vision_ms": 98,
            },
        },
    )


def scenario_d(base_url: str) -> None:
    print("=== Scenario D: Automated 2-Minute Field Stream (Mixed Realistic Sequence) ===")
    sequence = [
        (0, "Node-01-NorthField", "dog", 0.78, 0.19, False, False),
        (8, "Node-02-OrchardEast", "bird", 0.88, 0.83, False, False),
        (17, "Node-02-OrchardEast", "bird", 0.91, 0.85, False, False),
        (23, "Node-02-OrchardEast", "bird", 0.0, 0.0, False, True),
        (35, "Node-03-GrainSilo", "background", 0.69, 0.14, False, False),
        (48, "Node-01-NorthField", "dog", 0.93, 0.91, True, False),
        (56, "Node-01-NorthField", "dog", 0.0, 0.0, False, True),
        (70, "Node-03-GrainSilo", "bird", 0.85, 0.79, False, False),
        (79, "Node-03-GrainSilo", "bird", 0.89, 0.84, False, False),
        (88, "Node-03-GrainSilo", "bird", 0.92, 0.87, False, False),
        (96, "Node-03-GrainSilo", "bird", 0.0, 0.0, False, True),
        (108, "Node-02-OrchardEast", "dog", 0.80, 0.25, False, False),
        (118, "Node-01-NorthField", "dog", 0.90, 0.88, True, False),
        (120, "Node-01-NorthField", "dog", 0.0, 0.0, False, True),
    ]
    start = time.time()
    for offset, node, species, audio_c, vision_c, pir, cleared in sequence:
        wait = (start + offset) - time.time()
        if wait > 0:
            time.sleep(wait)
        if cleared:
            post_event(
                base_url,
                {
                    "node_id": node,
                    "timestamp": now_iso(),
                    "species": species,
                    "animal_cleared": True,
                },
            )
        else:
            a_ms = random.randint(49, 57)
            v_ms = random.randint(102, 118)
            post_event(
                base_url,
                {
                    "node_id": node,
                    "timestamp": now_iso(),
                    "species": species,
                    "audio_conf": audio_c,
                    "vision_conf": vision_c,
                    "pir_triggered": pir,
                    "latency_ms": a_ms + v_ms,
                    "edge_metrics": {
                        "esp32_ram_kb": 14.8,
                        "esp32_flash_kb": 52.4,
                        "audio_ms": a_ms,
                        "vision_ms": v_ms,
                    },
                },
            )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Simulate ESP32 + Raspberry Pi edge telemetry to Detect & Deter backend"
    )
    parser.add_argument(
        "--url",
        default=DEFAULT_API_URL,
        help=f"Backend base URL (default: {DEFAULT_API_URL})",
    )
    parser.add_argument(
        "--scenario",
        choices=["A", "B", "C", "D"],
        required=True,
        help="Scenario A (Dog), B (Persistent Bird), C (False Alarm), D (2-Min Stream)",
    )
    args = parser.parse_args()

    try:
        if args.scenario == "A":
            scenario_a(args.url)
        elif args.scenario == "B":
            scenario_b(args.url)
        elif args.scenario == "C":
            scenario_c(args.url)
        elif args.scenario == "D":
            scenario_d(args.url)
        return 0
    except requests.RequestException as exc:
        print(f"Error communicating with backend at {args.url}: {exc}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("\nSimulation interrupted by user.")
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
