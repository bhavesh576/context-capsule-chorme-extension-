// Helper function to extract text AND image/file attachments cleanly
function extractDataFromPage() {
  let contextText = "";
  let imageUrls = [];

  if (window.location.hostname.includes("chatgpt.com")) {
    let bubbles = document.querySelectorAll('div[data-message-author-role]');
    
    if (bubbles.length > 0) {
      bubbles.forEach(bubble => {
        let role = bubble.getAttribute('data-message-author-role');
        let speaker = role === "user" ? "User: " : "AI: ";
        contextText += speaker + bubble.innerText + "\n\n";

        // Scan for images inside the chat bubble text
        let images = bubble.querySelectorAll('img');
        images.forEach(img => {
          let src = img.src;
          if (src && !src.includes('avatar') && !src.includes('profile')) {
            imageUrls.push(src);
          }
        });
      });
    } else {
      contextText = "ERROR: Could not find chat bubbles. OpenAI may have updated their website.";
    }

    // NEW CHATGPT UPGRADE: Look for attachment previews (images/files uploaded by user)
    let attachments = document.querySelectorAll('div[class*="attachment"], div[class*="file-wrapper"] img');
    attachments.forEach(img => {
      if (img.src && !imageUrls.includes(img.src)) {
        imageUrls.push(img.src);
      }
    });
  } 
  else if (window.location.hostname.includes("gemini.google.com")) {
    let bubbles = document.querySelectorAll('message-content, .message-content, .model-response, .user-query');
    
    if (bubbles.length > 0) {
      bubbles.forEach(bubble => {
        contextText += bubble.innerText + "\n\n";
        
        // Scan for standard inline text images
        let images = bubble.querySelectorAll('img');
        images.forEach(img => {
          let src = img.src;
          if (src && !src.includes('avatar') && !src.includes('profile') && !src.includes('mat-icon')) {
            imageUrls.push(src);
          }
        });
      });
    } else {
      contextText = "ERROR: Could not find Gemini chat bubbles.";
    }

    // NEW GEMINI UPGRADE: Target Gemini's specific thumbnail preview containers for uploaded images/files
    let geminiAttachments = document.querySelectorAll('mat-card img, .image-preview img, thumbnail-img img, [class*="thumbnail"] img');
    geminiAttachments.forEach(img => {
      let src = img.src;
      if (src && !src.includes('avatar') && !src.includes('profile') && !imageUrls.includes(src)) {
        imageUrls.push(src);
      }
    });
  }

  return {
    text: contextText.replace(/\n{3,}/g, '\n\n').trim(),
    images: [...new Set(imageUrls)] 
  };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
  if (request.action === "PING") {
    sendResponse({ status: "alive" });
    return true;
  }

  // ==========================================
  // ACTION 1: Popup Button Save
  // ==========================================
  if (request.action === "EXTRACT_CONTEXT") {
    let data = extractDataFromPage();
    let snippet = data.text.substring(0, 2000);
    if (data.text.length > 2000) snippet += "\n\n...[Context Snippet]"; 
    
    sendResponse({ context: snippet, images: data.images });
  }

  // ==========================================
  // ACTION 2: Hotkey Save
  // ==========================================
  if (request.action === "HOTKEY_SAVE") {
    let data = extractDataFromPage();
    let snippet = data.text.substring(0, 2000);
    if (data.text.length > 2000) snippet += "\n\n...[Context Snippet]";

    let defaultName = "Context - " + new Date().toLocaleTimeString();
    let customTopic = window.prompt("💊 Context Capsule\nSave this context as:", defaultName);

    if (customTopic !== null) {
      const newProject = {
        title: customTopic.trim() !== "" ? customTopic : defaultName,
        text: snippet,
        images: data.images 
      };

      chrome.storage.local.get(['projects'], (storageData) => {
        const projects = storageData.projects || [];
        projects.push(newProject);
        chrome.storage.local.set({ projects: projects, selectedContext: newProject }, () => {
          alert(`✅ Saved: ${newProject.title}\n📷 Images/Attachments found: ${data.images.length}`);
        });
      });
    }
  }

  // ==========================================
  // ACTION 3: Inject Context
  // ==========================================
  if (request.action === "INJECT_CONTEXT") {
    let textbox = null;
    
    if (window.location.hostname.includes("chatgpt.com")) {
      textbox = document.querySelector('#prompt-textarea') || document.querySelector('div[contenteditable="true"]');
    } 
    else if (window.location.hostname.includes("gemini.google.com")) {
      let richText = document.querySelector('rich-textarea');
      if (richText) textbox = richText.shadowRoot ? richText.shadowRoot.querySelector('[contenteditable="true"]') : richText;
      if (!textbox) textbox = document.querySelector('div[data-placeholder*="Ask Gemini"]') || document.querySelector('div[contenteditable="true"]');
    }

    if (textbox) {
      textbox.focus();
      let success = document.execCommand('insertText', false, request.payload);
      
      if (!success) {
        if (textbox.isContentEditable) textbox.textContent = request.payload;
        else textbox.value = request.payload;
        textbox.dispatchEvent(new Event('input', { bubbles: true }));
      }
      sendResponse({ status: "Success" });
    } else {
      sendResponse({ status: "Error" });
    }
  }
  
  return true; 
});