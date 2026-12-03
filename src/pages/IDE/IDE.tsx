import { useState, useRef, useEffect, useCallback } from 'react';
import './IDE.css';

/* ── Pyodide types (loaded from CDN) ─────────────────────────────────── */
interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (msg: string) => void }) => void;
  setStderr: (opts: { batched: (msg: string) => void }) => void;
  loadPackage: (packages: string | string[]) => Promise<void>;
}

declare global {
  interface Window {
    loadPyodide?: (opts?: { indexURL?: string }) => Promise<PyodideInterface>;
  }
}

const DEFAULT_CODE = `# UHCR Plugin System with Interactive Input
import uhcr
from uhcr.plugin import PluginBase

class MyPlugin(PluginBase):
    def __init__(self):
        super().__init__()
        self.name = "my-first-plugin"
        self.version = "1.0.0"

    def initialize(self):
        print(f"✅ Initializing {self.name} v{self.version}")
        print(f"Using UHCR Core v{uhcr.__version__}")

    def execute(self, message="Hello"):
        print(f"⚡ Executing with: {message}")
        return {"status": "ok", "message": message}

# Run the plugin
plugin = MyPlugin()
plugin.initialize()

# Test interactive input (uses JavaScript prompt)
user_name = input("Enter your name: ")
print(f"Welcome, {user_name}!")

result = plugin.execute(f"UHCR running for {user_name}!")
print(f"\\nResult: {result}")
`;

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';

export function IDE() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [pyodideReady, setPyodideReady] = useState(false);
  const [loadingPyodide, setLoadingPyodide] = useState(false);

  const pyodideRef = useRef<PyodideInterface | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const lineCount = code.split('\n').length;

  /* ── Pyodide loader ───────────────────────────────────────────────── */
  const loadPyodide = useCallback(async () => {
    if (pyodideRef.current || loadingPyodide) return;
    setLoadingPyodide(true);

    try {
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `${PYODIDE_CDN}pyodide.js`;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Pyodide'));
          document.head.appendChild(script);
        });
      }

      const pyodide = await window.loadPyodide!({ indexURL: PYODIDE_CDN });
      pyodideRef.current = pyodide;

      // Set up stdout/stderr capture before running init code
      const initOutput: string[] = [];
      pyodide.setStdout({
        batched: (msg: string) => {
          initOutput.push(msg + '\n');
          setOutput([...initOutput]);
        },
      });

      // Install UHCR package from PyPI using micropip
      setOutput(['⏳ Loading micropip...\n']);
      await pyodide.loadPackage('micropip');
      
      setOutput((prev) => [...prev, '📦 Installing UHCR from PyPI...\n']);
      await pyodide.runPythonAsync(`
import micropip
await micropip.install('uhcr')
print("✅ UHCR package installed successfully!")

# Verify installation
import uhcr
print(f"✓ UHCR version: {uhcr.__version__}")
      `);

      // Patch input() to use JavaScript prompt()
      await pyodide.runPythonAsync(`
import builtins
import js

def browser_input(prompt_text=""):
    """Redirect Python input() to JavaScript prompt()"""
    result = js.prompt(str(prompt_text))
    if result is None:
        raise KeyboardInterrupt("Input cancelled")
    return str(result)

# Replace built-in input with browser version
builtins.input = browser_input
print("✓ input() function patched to use browser prompt")
      `);

      setPyodideReady(true);
      // Don't add extra message here since the Python code prints it
    } catch (err) {
      setOutput((prev) => [...prev, `Error loading Python runtime: ${err}\n`]);
    } finally {
      setLoadingPyodide(false);
    }
  }, [loadingPyodide]);

  useEffect(() => {
    void loadPyodide();
  }, [loadPyodide]);

  /* ── Run code ─────────────────────────────────────────────────────── */
  const handleRun = async () => {
    if (!pyodideRef.current || running) return;
    setRunning(true);
    setOutput([]); // Clear output on new run (W3S style)

    const collected: string[] = [];

    pyodideRef.current.setStdout({
      batched: (msg: string) => {
        collected.push(msg + '\n');
        setOutput([...collected]);
      },
    });
    pyodideRef.current.setStderr({
      batched: (msg: string) => {
        collected.push(`${msg}\n`);
        setOutput([...collected]);
      },
    });

    try {
      await pyodideRef.current.runPythonAsync(code);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      collected.push(`${msg}\n`);
    }

    setOutput([...collected]);
    setRunning(false);
  };

  /* ── Helpers ──────────────────────────────────────────────────────── */
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newCode = code.substring(0, start) + '    ' + code.substring(end);
      setCode(newCode);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  return (
    <div className="w3s-ide-container">
      {/* ── Top Bar ─────────────────────────────────────────────────── */}
      <div className="w3s-topbar">
        <div className="w3s-topbar-left">
          <h2>UHCR Try It Yourself</h2>
        </div>
        <div className="w3s-topbar-actions">
          <button
            className={`w3s-run-btn ${running ? 'running' : ''}`}
            onClick={handleRun}
            disabled={!pyodideReady || running}
          >
            {running ? 'Running...' : 'Run ❯'}
          </button>
        </div>
      </div>

      {/* ── Split Panes ─────────────────────────────────────────────── */}
      <div className="w3s-split-container">
        {/* Editor Pane (Left) */}
        <div className="w3s-pane w3s-editor-pane">
          <div className="w3s-pane-header">main.py</div>
          <div className="w3s-editor-wrapper">
            <div className="w3s-line-numbers" aria-hidden="true">
              {Array.from({ length: Math.max(10, lineCount) }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={editorRef}
              className="w3s-code-input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Output Pane (Right) */}
        <div className="w3s-pane w3s-output-pane">
          <div className="w3s-pane-header">Result:</div>
          <div className="w3s-output-wrapper" ref={outputRef}>
            {loadingPyodide && !pyodideReady && (
              <div className="w3s-loading-msg">Loading Python Environment...</div>
            )}
            {output.map((line, i) => (
              <pre key={i} className="w3s-output-line">
                {line}
              </pre>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
