# CF Problem Setup

A lightweight, purpose-built Chrome extension that automates local environment setup for competitive programming. Inspired by Competitive Companion, this extension is designed from scratch to seamlessly integrate with local editors by scraping problem data from Codeforces and transmitting it to a local environment.

## Overview

In competitive programming, manually copying test cases and creating project files introduces friction and consumes critical time. This extension solves that by acting as a bridge between the Codeforces problem page and your local file system. 

When triggered, it parses the Document Object Model (DOM) of the active Codeforces problem page, sanitizes the extracted test cases, and dispatches a JSON payload containing the problem name and inputs to a local server listening on a designated port (localhost:10043).

## Architecture & Data Flow

The extension leverages the Chrome Manifest V3 API and operates using three main components working in sequence:

1. manifest.json (Configuration & Permissions)
Defines the extension's metadata and explicitly grants host permissions for Codeforces and the local server. This configuration is strictly required to bypass Cross-Origin Resource Sharing (CORS) restrictions when communicating with localhost. It also grants permissions for interacting with the active tab and executing scripts.

2. background.js (Service Worker / Controller)
Acts as the central event controller running in the background. 
* Validation: It listens for user interaction via the extension icon click and validates the current URL to ensure it is a Codeforces problem or contest page.
* Injection: Upon validation, it injects the content script into the active tab.
* Routing: It listens for the scraped data payload from the content script. Instead of the content script attempting a direct network request, the background script acts as the proxy, executing the POST request to http://localhost:10043/setup. This architectural separation prevents browser-level CORS blocking.

3. content.js (Content Script / Parser)
The parsing engine executed within the context of the web page. 
* Targeting: It queries the DOM for specific Codeforces CSS classes (.problem-statement .title and .problem-statement .input pre).
* Sanitization: It employs a regular expression pipeline to strip out structural HTML tags (like <br> and <div>) and formats the raw text into standard newline-delimited strings suitable for standard input (stdin) testing.
* Dispatch: It packages the sanitized problem name and inputs into a JSON object and passes it back to the background script via Chrome's messaging API.

## Installation and Setup

### 1. Load the Extension
1. Clone or download the repository to your local machine.
2. Open Chrome and navigate to chrome://extensions/.
3. Enable Developer mode via the toggle in the top right corner.
4. Click Load unpacked and select the directory containing your extension files.
5. Pin the extension to your toolbar for accessibility.

### 2. Configure the Local Server Listener
Because browser extensions cannot directly write to a local file system for security reasons, you must run a lightweight local HTTP server to receive the data payload. 

You will need to write a script (in Python, Node.js, or any preferred language) that performs the following tasks:
* Listen: Bind to localhost on port 10043.
* Endpoint: Expose a POST endpoint at /setup.
* Parse: Accept and decode the incoming JSON payload containing the name and inputs keys.
* Execute: 
  * Create a new directory on your machine named after the problem.
  * Create an input.txt file within that directory and write the parsed input string to it.
  * (Optional) Automatically generate your standard C++, Java, or Python boilerplate file in that same directory.
* Respond: Send a standard 200 OK response back to the extension with appropriate CORS headers (Access-Control-Allow-Origin: *).

### 3. Usage Workflow
1. Ensure your local server script is running in the background.
2. Navigate to any Codeforces problem page.
3. Click the extension icon.
4. The system will silently scrape, transmit, and generate your local project folder and test case files, ready for immediate coding.

## Industry Application: Automated Test Harnesses

The architecture of this extension mimics the standard software engineering practice of automated test harness generation. In high-frequency algorithmic trading and large-scale system design, standardizing the Input/Output (I/O) pipeline is critical. 

By pulling live test cases and formatting them into standard .txt files locally, developers can pipe these inputs directly into compiled binaries via the command line (e.g., ./program < input.txt). This allows for rapid, isolated regression testing and debugging without the latency or unreliability of relying on remote web-based Integrated Development Environments (IDEs).