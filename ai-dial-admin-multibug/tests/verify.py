"""
Verifier for ai-dial-admin-multibug task.
Runs each test file independently and assigns partial credit.
Each of the 8 modules contributes 0.125 to the total score (8 × 0.125 = 1.0).
"""

import subprocess
import os
from pathlib import Path

WORKSPACE = "/workspace"
TEST_DIR = os.path.join(WORKSPACE, "tests")
REWARD_FILE = "/logs/verifier/reward.txt"
LOG_DIR = "/logs/verifier"

TEST_FILES = [
    "deployment-validator.test.js",
    "role-permission-resolver.test.js",
    "model-config-merger.test.js",
    "pagination-helper.test.js",
    "csv-entity-exporter.test.js",
    "entity-search-filter.test.js",
    "api-response-transformer.test.js",
    "audit-log-formatter.test.js",
]

WEIGHT_PER_TEST = 1.0 / len(TEST_FILES)


def run_test(test_file):
    """Run a single test file and return (passed, output)."""
    test_path = os.path.join(TEST_DIR, test_file)
    if not os.path.exists(test_path):
        return False, f"Test file not found: {test_path}"

    try:
        result = subprocess.run(
            ["node", test_path],
            capture_output=True,
            text=True,
            timeout=30,
            cwd=WORKSPACE,
        )
        passed = result.returncode == 0
        output = result.stdout + result.stderr
        return passed, output
    except subprocess.TimeoutExpired:
        return False, "TIMEOUT"
    except Exception as e:
        return False, f"ERROR: {str(e)}"


def main():
    Path(LOG_DIR).mkdir(parents=True, exist_ok=True)

    total_score = 0.0
    results = []

    for test_file in TEST_FILES:
        passed, output = run_test(test_file)
        weight = WEIGHT_PER_TEST
        score = weight if passed else 0.0
        total_score += score

        status = "PASS" if passed else "FAIL"
        results.append((test_file, status, score, output))
        print(f"{status}: {test_file} ({score:.4f}/{weight:.4f})")
        if not passed:
            # Print first 5 lines of error output for debugging
            error_lines = output.strip().split("\n")[:5]
            for line in error_lines:
                print(f"  > {line}")

    # Round to 4 decimal places
    total_score = round(total_score, 4)

    print(f"\n{'='*60}")
    print(f"TOTAL SCORE: {total_score:.4f} / 1.0")
    print(f"PASSED: {sum(1 for _, s, _, _ in results if s == 'PASS')}/{len(TEST_FILES)}")
    print(f"{'='*60}")

    # Write reward
    Path(REWARD_FILE).write_text(str(total_score))
    print(f"\nReward written to {REWARD_FILE}: {total_score}")


if __name__ == "__main__":
    main()
