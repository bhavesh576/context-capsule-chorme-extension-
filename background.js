// Function to check if the script is alive, and inject it if it's not
async function ensureScriptInjected(tabId) {
  try {
    // Try to ping the tab
    await chrome.tabs.sendMessage(tabId, { action: "PING" });
  } catch (err) {
    // If we get an error, the script isn't there! Let's auto-inject it.
    console.log("Script missing. Auto-injecting Context Capsule...");
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['scripts/content.js']
    });
    // Give it a tiny fraction of a second to wake up
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

// Listen for keyboard shortcuts defined in manifest.json
chrome.commands.onCommand.addListener(async (command) => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  // RUN THE AUTO-INJECTOR BEFORE DOING ANYTHING ELSE
  await ensureScriptInjected(tab.id);

  if (command === "save-context") {
    // Tell the webpage to run the save routine
    chrome.tabs.sendMessage(tab.id, { action: "HOTKEY_SAVE" });
  }

  if (command === "inject-context") {
    // Get the currently selected project from memory
    chrome.storage.local.get(['selectedContext'], (data) => {
      if (data.selectedContext && data.selectedContext.text) {
        // Tell the webpage to paste the text
        chrome.tabs.sendMessage(tab.id, {
          action: "INJECT_CONTEXT",
          payload: "[Context Capsule - " + data.selectedContext.title + "]:\n\n" + data.selectedContext.text
        });
      }
    });
  }
});