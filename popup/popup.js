// Function to refresh the list of saved projects
function loadProjects() {
  chrome.storage.local.get(['projects', 'selectedContext'], (data) => {
    const projects = data.projects || [];
    const listDiv = document.getElementById('projectList');
    const statusDiv = document.getElementById('status');
    listDiv.innerHTML = ''; 

    // Update status or reset it if nothing is selected
    if (data.selectedContext) {
      statusDiv.innerText = "Selected: " + data.selectedContext.title;
    } else {
      statusDiv.innerText = "No context selected yet.";
    }

    if (projects.length === 0) {
      listDiv.innerHTML = '<p style="color: #999;">No context saved yet.</p>';
      return;
    }

    projects.forEach(project => {
      let item = document.createElement('div');
      item.className = 'project-item';
      item.innerText = project.title; // This now displays your custom name
      
      item.addEventListener('click', () => {
        // Save selected item to storage so ALL tabs can see it
        chrome.storage.local.set({ selectedContext: project }, () => {
          statusDiv.innerText = "Selected: " + project.title;
        });
      });
      
      listDiv.appendChild(item);
    });
  });
}

// 1. Save Context Action (NOW WITH TOPIC NAMING)
document.getElementById('saveBtn').addEventListener('click', async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.tabs.sendMessage(tab.id, { action: "EXTRACT_CONTEXT" }, (response) => {
    if (response && response.context) {
      
      // Prompt the user for a custom topic name
      let defaultName = "Context - " + new Date().toLocaleTimeString();
      let customTopic = prompt("Enter a topic name for this context:", defaultName);
      
      // If the user clicks "Cancel" on the prompt box, abort saving
      if (customTopic === null) return; 

      const newProject = {
        title: customTopic.trim() !== "" ? customTopic : defaultName,
        text: response.context
      };
      
      chrome.storage.local.get(['projects'], (data) => {
        const projects = data.projects || [];
        projects.push(newProject);
        chrome.storage.local.set({ projects: projects }, () => {
          loadProjects(); 
        });
      });
    } else {
      alert("Could not extract context. Try refreshing this tab once!");
    }
  });
});

// 2. Inject Context Action
document.getElementById('injectBtn').addEventListener('click', async () => {
  chrome.storage.local.get(['selectedContext'], async (data) => {
    if (!data.selectedContext || !data.selectedContext.text) {
      alert("Please click a saved project from the list first!");
      return;
    }

    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, { 
      action: "INJECT_CONTEXT", 
      payload: "[Context Capsule - " + data.selectedContext.title + "]:\n\n" + data.selectedContext.text 
    }, (response) => {
      if(response && response.status === "Success") {
        window.close(); // Close popup automatically on success!
      } else {
        alert("Make sure the AI chat box is visible on your screen!");
      }
    });
  });
});

// 3. NEW: Clear All Projects Action
document.getElementById('clearBtn').addEventListener('click', () => {
  // Ask for confirmation before deleting everything
  if (confirm("Are you sure you want to delete all saved contexts?")) {
    chrome.storage.local.remove(['projects', 'selectedContext'], () => {
      loadProjects(); // Refresh the UI to show the empty list
    });
  }
});

// Always load up data on open
loadProjects();