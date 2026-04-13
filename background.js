// 1. Inject the scraper when the extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.url.includes("codeforces.com/problemset/problem") || tab.url.includes("codeforces.com/contest/")) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });
  } else {
    console.log("Not a Codeforces problem page.");
  }
});

// 2. Listen for the scraped data and send it to localhost
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "sendToServer") {
    
    fetch('http://localhost:10043/setup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: message.name,
        inputs: message.inputs
      })
    })
    .then(response => {
      console.log("Successfully sent to local server!");
    })
    .catch(err => {
      console.error("Error: Make sure your local Python server is running!", err);
    });
  }
});