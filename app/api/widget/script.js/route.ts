import { NextRequest, NextResponse } from 'next/server'

// GET /api/widget/script.js - Serve the widget loader script
export async function GET(req: NextRequest) {
  const script = `
(function() {
  // Get script attributes
  var currentScript = document.currentScript || (function() {
    var scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();
  
  var chatbotId = currentScript.getAttribute('data-chatbot-id');
  var position = currentScript.getAttribute('data-position') || 'bottom-right';
  var primaryColor = currentScript.getAttribute('data-primary-color') || '#0066CC';
  var bubbleIcon = currentScript.getAttribute('data-bubble-icon') || 'chat';
  
  if (!chatbotId) {
    console.error('EasyChat: chatbot-id is required');
    return;
  }
  
  // Create styles
  var styles = \`
    #easychat-widget-container {
      position: fixed;
      \${position.includes('bottom') ? 'bottom: 20px;' : 'top: 20px;'}
      \${position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    
    #easychat-bubble {
      width: 60px;
      height: 60px;
      background-color: \${primaryColor};
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 8px rgba(0,0,0,0.2);
      transition: transform 0.2s;
    }
    
    #easychat-bubble:hover {
      transform: scale(1.1);
    }
    
    #easychat-bubble svg {
      width: 30px;
      height: 30px;
      fill: white;
    }
    
    #easychat-iframe {
      display: none;
      width: 380px;
      height: 600px;
      border: none;
      border-radius: 12px;
      box-shadow: 0 5px 40px rgba(0,0,0,0.16);
      background: white;
    }
    
    #easychat-widget-container.open #easychat-bubble {
      display: none;
    }
    
    #easychat-widget-container.open #easychat-iframe {
      display: block;
    }
    
    @media (max-width: 480px) {
      #easychat-widget-container {
        bottom: 0 !important;
        right: 0 !important;
        left: 0 !important;
        top: auto !important;
      }
      
      #easychat-iframe {
        width: 100vw;
        height: 100vh;
        border-radius: 0;
      }
    }
  \`;
  
  // Inject styles
  var styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
  
  // Create widget container
  var container = document.createElement('div');
  container.id = 'easychat-widget-container';
  
  // Create bubble
  var bubble = document.createElement('div');
  bubble.id = 'easychat-bubble';
  bubble.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 3 .97 4.29L1 23l6.71-1.97C9 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.41 0-2.73-.36-3.88-.99l-.28-.15-2.87.84.84-2.87-.15-.28C4.36 14.73 4 13.41 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z"/></svg>';
  
  // Create iframe
  var iframe = document.createElement('iframe');
  iframe.id = 'easychat-iframe';
  iframe.src = window.location.origin + '/widget/' + chatbotId;
  iframe.allow = 'microphone; clipboard-write';
  
  // Add elements to container
  container.appendChild(bubble);
  container.appendChild(iframe);
  document.body.appendChild(container);
  
  // Handle bubble click
  bubble.addEventListener('click', function() {
    container.classList.add('open');
  });
  
  // Handle messages from iframe
  window.addEventListener('message', function(event) {
    if (event.data && event.data.type === 'close-widget') {
      container.classList.remove('open');
    }
  });
})();
`

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  })
}