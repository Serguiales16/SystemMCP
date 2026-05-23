document.addEventListener('DOMContentLoaded', () => {
  // Config Tab Navigation
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Remove active from all tabs
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabPanes.forEach(pane => pane.classList.remove('active'));

      // Add active to clicked tab
      button.classList.add('active');
      const targetPane = document.getElementById(button.getAttribute('data-tab'));
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });

  // Elements
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const configForm = document.getElementById('config-form');
  const transportModeSelect = document.getElementById('transportMode');
  const portInput = document.getElementById('port');
  const llmProviderSelect = document.getElementById('llmProvider');
  const llmApiKeyInput = document.getElementById('llmApiKey');
  const llmModelSelect = document.getElementById('llmModel');
  const togglePassBtn = document.getElementById('toggle-pass-btn');
  const restartWarning = document.getElementById('restart-warning');

  // SharedInfo Switch Elements
  const sharedCpuCheck = document.getElementById('sharedInfo-cpu');
  const sharedMemoryCheck = document.getElementById('sharedInfo-memory');
  const sharedDiskCheck = document.getElementById('sharedInfo-disk');
  const sharedNetworkCheck = document.getElementById('sharedInfo-network');
  const sharedProcessesCheck = document.getElementById('sharedInfo-processes');
  const sharedLlmCheck = document.getElementById('sharedInfo-llm');
  
  const toolSelect = document.getElementById('tool-select');
  const argumentsContainer = document.getElementById('arguments-container');
  const executeToolBtn = document.getElementById('execute-tool-btn');
  const toolResultDisplay = document.getElementById('tool-result-display');
  const executingBadge = document.getElementById('executing-badge');
  
  const terminalConsole = document.getElementById('terminal-console');
  const clearLogsBtn = document.getElementById('clear-logs-btn');
  const autoscrollChk = document.getElementById('autoscroll-chk');

  let ws = null;
  let reconnectInterval = null;

  // Toggle password visibility
  togglePassBtn.addEventListener('click', () => {
    const isPass = llmApiKeyInput.type === 'password';
    llmApiKeyInput.type = isPass ? 'text' : 'password';
  });

  // Load configuration
  async function loadConfig() {
    try {
      const response = await fetch('/api/config');
      if (!response.ok) throw new Error('Error al cargar la configuración');
      const config = await response.json();
      
      transportModeSelect.value = config.transportMode;
      portInput.value = config.port;
      llmProviderSelect.value = config.llm.provider;
      llmApiKeyInput.value = config.llm.apiKey;
      llmModelSelect.value = config.llm.model;

      sharedCpuCheck.checked = !!config.sharedInfo.cpu;
      sharedMemoryCheck.checked = !!config.sharedInfo.memory;
      sharedDiskCheck.checked = !!config.sharedInfo.disk;
      sharedNetworkCheck.checked = !!config.sharedInfo.network;
      sharedProcessesCheck.checked = !!config.sharedInfo.processes;
      sharedLlmCheck.checked = !!config.sharedInfo.llm;
    } catch (error) {
      appendLogLine({
        timestamp: new Date().toISOString(),
        level: 'error',
        message: `Error de API al cargar config: ${error.message}`
      });
    }
  }

  // Save configuration
  configForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const newConfig = {
      transportMode: transportModeSelect.value,
      port: parseInt(portInput.value, 10),
      llm: {
        provider: llmProviderSelect.value,
        apiKey: llmApiKeyInput.value,
        model: llmModelSelect.value
      },
      sharedInfo: {
        cpu: sharedCpuCheck.checked,
        memory: sharedMemoryCheck.checked,
        disk: sharedDiskCheck.checked,
        network: sharedNetworkCheck.checked,
        processes: sharedProcessesCheck.checked,
        llm: sharedLlmCheck.checked
      }
    };

    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      });

      if (!response.ok) throw new Error('Error al guardar configuración');
      const data = await response.json();

      if (data.success) {
        appendLogLine({
          timestamp: new Date().toISOString(),
          level: 'system',
          message: 'Configuración de compartición guardada correctamente.'
        });
        
        if (data.restartRequired) {
          restartWarning.classList.remove('hidden');
        } else {
          restartWarning.classList.add('hidden');
        }
      }
    } catch (error) {
      appendLogLine({
        timestamp: new Date().toISOString(),
        level: 'error',
        message: `Error de API al guardar config: ${error.message}`
      });
    }
  });

  // WebSocket connection for real-time logs
  function connectLogsWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/logs`;
    
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      statusDot.className = 'status-dot green';
      statusText.textContent = `Conectado (GUI en puerto ${portInput.value || window.location.port})`;
      
      appendLogLine({
        timestamp: new Date().toISOString(),
        level: 'system',
        message: '[SYSTEM] Consola de logs en tiempo real conectada.'
      });
      
      if (reconnectInterval) {
        clearInterval(reconnectInterval);
        reconnectInterval = null;
      }
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'history') {
        terminalConsole.innerHTML = '';
        msg.data.forEach(line => appendLogLine(line));
      } else if (msg.type === 'log') {
        appendLogLine(msg.data);
      } else if (msg.type === 'clear') {
        terminalConsole.innerHTML = '';
      }
    };

    ws.onclose = () => {
      statusDot.className = 'status-dot red';
      statusText.textContent = 'Desconectado (WS)';
      
      appendLogLine({
        timestamp: new Date().toISOString(),
        level: 'error',
        message: '[SYSTEM] Conexión de logs perdida. Reintentando en 3 segundos...'
      });

      if (!reconnectInterval) {
        reconnectInterval = setInterval(connectLogsWebSocket, 3000);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }

  function appendLogLine(log) {
    const lineEl = document.createElement('div');
    lineEl.className = `log-line ${log.level || 'info'}`;
    
    // Formatting timestamp
    const dateStr = log.timestamp ? log.timestamp.split('T')[1].slice(0, 8) : '';
    
    lineEl.textContent = `[${dateStr}] [${(log.level || 'info').toUpperCase()}] ${log.message}`;
    terminalConsole.appendChild(lineEl);

    if (autoscrollChk.checked) {
      terminalConsole.scrollTop = terminalConsole.scrollHeight;
    }
  }

  // Clear logs action
  clearLogsBtn.addEventListener('click', async () => {
    try {
      await fetch('/api/clear-logs', { method: 'POST' });
    } catch (err) {
      terminalConsole.innerHTML = '';
    }
  });

  // Dynamic Tool Arguments Render
  const toolSchemaFields = {
    get_cpu_info: [],
    get_memory_info: [],
    get_disk_info: [],
    get_network_info: [],
    get_network_latency: [
      { id: 'arg-host', label: 'Host a verificar (host)', type: 'text', placeholder: '8.8.8.8' }
    ],
    get_process_summary: [],
    get_top_processes: [
      { id: 'arg-limit', label: 'Límite de procesos (limit)', type: 'number', default: 10 },
      { id: 'arg-sortBy', label: 'Ordenar por', type: 'select', options: [
        { value: 'cpu', label: 'Consumo de CPU' },
        { value: 'mem', label: 'Consumo de RAM' }
      ]}
    ],
    search_process: [
      { id: 'arg-name', label: 'Nombre del proceso (name)', type: 'text', placeholder: 'node', required: true }
    ],
    ask_llm: [
      { id: 'arg-prompt', label: 'Pregunta o instrucción (prompt)', type: 'textarea', placeholder: 'Escribe algo aquí...', required: true },
      { id: 'arg-model', label: 'Modelo (model - opcional)', type: 'select', options: [
        { value: '', label: 'Predeterminado por Configuración' },
        { value: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile' },
        { value: 'llama3-8b-8192', label: 'llama3-8b-8192' },
        { value: 'mixtral-8x7b-32768', label: 'mixtral-8x7b-32768' },
        { value: 'gemma2-9b-it', label: 'gemma2-9b-it' }
      ]},
      { id: 'arg-systemPrompt', label: 'System Prompt (opcional)', type: 'textarea', placeholder: 'Instrucciones iniciales...', required: false }
    ]
  };

  function renderToolFields() {
    const selectedTool = toolSelect.value;
    const fields = toolSchemaFields[selectedTool] || [];
    
    argumentsContainer.innerHTML = '';
    
    if (fields.length === 0) {
      argumentsContainer.innerHTML = '<p class="form-help" style="text-align: center;">Esta herramienta no requiere parámetros de entrada.</p>';
      return;
    }

    fields.forEach(field => {
      const group = document.createElement('div');
      group.className = 'form-group';
      
      const label = document.createElement('label');
      label.htmlFor = field.id;
      label.textContent = field.label;
      group.appendChild(label);

      if (field.type === 'textarea') {
        const input = document.createElement('textarea');
        input.id = field.id;
        input.placeholder = field.placeholder || '';
        input.required = !!field.required;
        input.rows = 3;
        // style override for textarea to match input
        input.style.width = '100%';
        input.style.padding = '0.75rem 1rem';
        input.style.background = 'rgba(0, 0, 0, 0.3)';
        input.style.border = '1px solid var(--panel-border)';
        input.style.borderRadius = '8px';
        input.style.color = 'var(--text-primary)';
        input.style.fontFamily = 'var(--font-sans)';
        input.style.resize = 'vertical';
        group.appendChild(input);
      } else if (field.type === 'select') {
        const selectWrapper = document.createElement('div');
        selectWrapper.className = 'select-wrapper';
        
        const select = document.createElement('select');
        select.id = field.id;
        
        field.options.forEach(opt => {
          const o = document.createElement('option');
          o.value = opt.value;
          o.textContent = opt.label;
          select.appendChild(o);
        });
        
        selectWrapper.appendChild(select);
        group.appendChild(selectWrapper);
      } else {
        const input = document.createElement('input');
        input.id = field.id;
        input.type = field.type;
        if (field.type === 'number') {
          input.value = field.default !== undefined ? field.default : '';
        } else {
          input.placeholder = field.placeholder || '';
        }
        input.required = !!field.required;
        group.appendChild(input);
      }

      argumentsContainer.appendChild(group);
    });
  }

  toolSelect.addEventListener('change', renderToolFields);

  // Execute Tool
  executeToolBtn.addEventListener('click', async () => {
    const selectedTool = toolSelect.value;
    const fields = toolSchemaFields[selectedTool] || [];
    const args = {};

    // Validate inputs
    let isValid = true;
    fields.forEach(field => {
      const el = document.getElementById(field.id);
      if (el) {
        if (el.required && !el.value.trim()) {
          el.focus();
          isValid = false;
          return;
        }
        
        let val = el.value;
        if (field.type === 'number') {
          val = parseFloat(val);
        }
        
        if (field.type === 'select' && val === '') {
          // Skip optional empty select parameters
          return;
        }
        
        if (val !== '' && !isNaN(val)) {
          const key = field.id.replace('arg-', '');
          args[key] = val;
        } else if (val !== '') {
          const key = field.id.replace('arg-', '');
          args[key] = val;
        }
      }
    });

    if (!isValid) return;

    // UI state loading
    executingBadge.classList.remove('hidden');
    toolResultDisplay.textContent = '/* Procesando llamada a la herramienta... */';
    toolResultDisplay.style.color = 'var(--text-secondary)';

    try {
      const response = await fetch('/api/test-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedTool, args })
      });

      const result = await response.json();
      
      toolResultDisplay.textContent = JSON.stringify(result, null, 2);
      if (result.isError) {
        toolResultDisplay.style.color = 'var(--accent-red)';
      } else {
        toolResultDisplay.style.color = '#34d399'; // smooth green
      }
    } catch (err) {
      toolResultDisplay.textContent = JSON.stringify({
        isError: true,
        content: [{ type: 'text', text: `Error de red al invocar herramienta: ${err.message}` }]
      }, null, 2);
      toolResultDisplay.style.color = 'var(--accent-red)';
    } finally {
      executingBadge.classList.add('hidden');
    }
  });

  // Init
  loadConfig().then(() => {
    connectLogsWebSocket();
    renderToolFields();
  });
});
