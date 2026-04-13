function scrapeCF() {
  // 1. Extract Problem Name
  const titleNode = document.querySelector('.problem-statement .title');
  let problemName = titleNode ? titleNode.innerText : "Problem";
  problemName = problemName.replace(/[^a-zA-Z0-9]/g, '_');
  problemName = problemName.replace('__', '_');

  // 2. Extract Test Case Inputs
  const inputNodes = document.querySelectorAll('.problem-statement .input pre');
  let inputs = "";
  
  inputNodes.forEach(node => {
    // Pipeline to handle both <br> and <div> separations
    let text = node.innerHTML
      .replace(/<br\s*[\/]?>/gi, '\n') // 1. Convert <br> or <br/> to newlines
      .replace(/<\/div>/gi, '\n')      // 2. Convert closing </div> to newlines
      .replace(/<[^>]+>/g, '')         // 3. Strip all remaining HTML tags (like <div class="...">)
      .replace(/\n+/g, '\n')           // 4. Collapse multiple consecutive newlines into one
      .trim();                         // 5. Remove leading/trailing whitespace

    console.log("Raw HTML:", node.innerHTML);
    inputs += text + "\n\n"; 
  });
  
  console.log("ips:\n", inputs);

  // 3. Send data to our background script instead of the local server directly
  chrome.runtime.sendMessage({
    action: "sendToServer",
    name: problemName,
    inputs: inputs.trim() // Trim the final string to avoid trailing blank lines
  });
}

scrapeCF();