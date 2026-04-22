import sys
import subprocess
import argparse
import os

def main():
    parser = argparse.ArgumentParser(description="Career-Ops Job Scorer Wrapper")
    parser.add_argument("--url", required=True, help="Job URL to evaluate")
    args = parser.parse_args()

    url = args.url
    print(f">>> Processing URL: {url}")

    # Step 1: Use a simple node script to fetch JD text using Playwright
    # Since the project already has playwright in node_modules, we'll use it.
    fetch_script = f"""
const {{ chromium }} = require('playwright');
(async () => {{
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {{
    await page.goto('{url}', {{ waitUntil: 'networkidle' }});
    const text = await page.evaluate(() => document.body.innerText);
    process.stdout.write(text);
  }} catch (e) {{
    process.stderr.write(e.message);
    process.exit(1);
  }} finally {{
    await browser.close();
  }}
}})();
"""
    with open("fetch_jd.js", "w") as f:
        f.write(fetch_script)

    print(">>> Fetching job description...")
    try:
        result = subprocess.run(["node", "fetch_jd.js"], capture_output=True, text=True, check=True)
        jd_text = result.stdout
        if not jd_text.strip():
            print(">>> Error: Empty JD text fetched.")
            return
    except subprocess.CalledProcessError as e:
        print(f">>> Error fetching JD: {e.stderr}")
        return
    finally:
        if os.path.exists("fetch_jd.js"):
            os.remove("fetch_jd.js")

    # Step 2: Save JD text to a temporary file
    jd_path = "temp_jd.txt"
    with open(jd_path, "w") as f:
        f.write(jd_text)

    # Step 3: Run openai-eval.mjs
    print(">>> Running OpenAI Evaluation...")
    try:
        # Pass the file path to openai-eval.mjs
        subprocess.run(["node", "openai-eval.mjs", "--file", jd_path], check=True)
    except subprocess.CalledProcessError as e:
        print(f">>> Error running evaluation: {e}")
    finally:
        if os.path.exists(jd_path):
            os.remove(jd_path)

if __name__ == "__main__":
    main()
