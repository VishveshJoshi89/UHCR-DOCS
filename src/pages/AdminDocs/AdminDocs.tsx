import { useState, useEffect } from 'react';
import './AdminDocs.css';

interface DocFile {
  name: string;
  path: string;
}

export function AdminDocs() {
  const [files, setFiles] = useState<DocFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string>('');

  const repo = import.meta.env.VITE_GITHUB_REPO;
  const branch = import.meta.env.VITE_GITHUB_BRANCH || 'main';
  const GITHUB_TOKEN = localStorage.getItem('github_token') || '';

  const [refreshKey, setRefreshKey] = useState(0);
  const loadFileList = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    let active = true;
    fetch(`https://api.github.com/repos/${repo}/contents/public/docs?ref=${branch}`)
      .then((response) => response.json() as Promise<DocFile[]>)
      .then((data) => {
        if (!active) return;
        const mdFiles = data
          .filter((file) => file.name.endsWith('.md'))
          .map((file) => ({
            name: file.name,
            path: file.path,
          }));
        setFiles(mdFiles);
      })
      .catch((err) => {
        if (active) {
          setMessage(`Error loading files: ${err}`);
        }
      });
    return () => {
      active = false;
    };
  }, [repo, branch, refreshKey]);

  const loadFileContent = async (path: string) => {
    try {
      const rawUrl = `https://raw.githubusercontent.com/${repo}/${branch}/${path}`;
      const response = await fetch(rawUrl);
      const text = await response.text();
      setContent(text);
      setSelectedFile(path);
      setMessage('');
    } catch (err) {
      setMessage(`Error loading file: ${err}`);
    }
  };

  const saveFile = async () => {
    if (!GITHUB_TOKEN) {
      setMessage('❌ GitHub token required. Set it below.');
      return;
    }

    setSaving(true);
    setMessage('Saving...');

    try {
      // Get current file SHA
      const fileRes = await fetch(
        `https://api.github.com/repos/${repo}/contents/${selectedFile}?ref=${branch}`,
        {
          headers: {
            Authorization: `token ${GITHUB_TOKEN}`,
          },
        }
      );
      const fileData = await fileRes.json();

      // Update file
      const updateRes = await fetch(
        `https://api.github.com/repos/${repo}/contents/${selectedFile}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `token ${GITHUB_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `docs: update ${selectedFile.split('/').pop()}`,
            content: btoa(unescape(encodeURIComponent(content))),
            sha: fileData.sha,
            branch: branch,
          }),
        }
      );

      if (updateRes.ok) {
        setMessage('✅ Saved successfully!');
      } else {
        const error = await updateRes.json();
        setMessage(`❌ Error: ${error.message}`);
      }
    } catch (err) {
      setMessage(`❌ Error saving: ${err}`);
    } finally {
      setSaving(false);
    }
  };

  const createNewFile = async () => {
    const fileName = prompt('Enter new file name (e.g., new-doc.md):');
    if (!fileName || !fileName.endsWith('.md')) {
      alert('Invalid file name. Must end with .md');
      return;
    }

    if (!GITHUB_TOKEN) {
      setMessage('❌ GitHub token required.');
      return;
    }

    try {
      const path = `public/docs/${fileName}`;
      const response = await fetch(
        `https://api.github.com/repos/${repo}/contents/${path}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `token ${GITHUB_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `docs: create ${fileName}`,
            content: btoa('# New Document\n\nWrite your content here...'),
            branch: branch,
          }),
        }
      );

      if (response.ok) {
        setMessage('✅ File created!');
        loadFileList();
      } else {
        const error = await response.json();
        setMessage(`❌ Error: ${error.message}`);
      }
    } catch (err) {
      setMessage(`❌ Error creating file: ${err}`);
    }
  };

  const deleteFile = async () => {
    if (!confirm(`Delete ${selectedFile}?`)) return;
    if (!GITHUB_TOKEN) {
      setMessage('❌ GitHub token required.');
      return;
    }

    try {
      const fileRes = await fetch(
        `https://api.github.com/repos/${repo}/contents/${selectedFile}?ref=${branch}`,
        {
          headers: {
            Authorization: `token ${GITHUB_TOKEN}`,
          },
        }
      );
      const fileData = await fileRes.json();

      const deleteRes = await fetch(
        `https://api.github.com/repos/${repo}/contents/${selectedFile}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `token ${GITHUB_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `docs: delete ${selectedFile.split('/').pop()}`,
            sha: fileData.sha,
            branch: branch,
          }),
        }
      );

      if (deleteRes.ok) {
        setMessage('✅ File deleted!');
        setSelectedFile('');
        setContent('');
        loadFileList();
      } else {
        const error = await deleteRes.json();
        setMessage(`❌ Error: ${error.message}`);
      }
    } catch (err) {
      setMessage(`❌ Error deleting: ${err}`);
    }
  };

  const setToken = () => {
    const token = prompt('Enter your GitHub Personal Access Token:');
    if (token) {
      localStorage.setItem('github_token', token);
      setMessage('✅ Token saved!');
    }
  };

  return (
    <div className="admin-docs-container">
      <div className="admin-header">
        <h1>📝 Docs Admin Panel</h1>
        <div className="admin-actions">
          <button onClick={setToken} className="btn-secondary">
            🔑 Set GitHub Token
          </button>
          <button onClick={createNewFile} className="btn-primary">
            ➕ New File
          </button>
        </div>
      </div>

      {message && <div className="admin-message">{message}</div>}

      <div className="admin-layout">
        {/* File List */}
        <div className="admin-sidebar">
          <h3>Documentation Files</h3>
          <ul className="file-list">
            {files.map((file) => (
              <li
                key={file.path}
                className={selectedFile === file.path ? 'active' : ''}
                onClick={() => loadFileContent(file.path)}
              >
                📄 {file.name}
              </li>
            ))}
          </ul>
        </div>

        {/* Editor */}
        <div className="admin-editor">
          {selectedFile ? (
            <>
              <div className="editor-header">
                <h3>{selectedFile.split('/').pop()}</h3>
                <div className="editor-actions">
                  <button
                    onClick={saveFile}
                    disabled={saving}
                    className="btn-save"
                  >
                    {saving ? '💾 Saving...' : '💾 Save'}
                  </button>
                  <button onClick={deleteFile} className="btn-delete">
                    🗑️ Delete
                  </button>
                </div>
              </div>
              <textarea
                className="editor-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                spellCheck={false}
              />
            </>
          ) : (
            <div className="editor-placeholder">
              ← Select a file to edit or create a new one
            </div>
          )}
        </div>
      </div>

      <div className="admin-help">
        <h4>ℹ️ How to use:</h4>
        <ol>
          <li>
            Create a GitHub Personal Access Token with <code>repo</code> scope:
            <br />
            <a
              href="https://github.com/settings/tokens/new"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/settings/tokens/new
            </a>
          </li>
          <li>Click "Set GitHub Token" and paste your token</li>
          <li>Select a file to edit, or create a new one</li>
          <li>Make changes and click Save</li>
          <li>Changes go live instantly on your site!</li>
        </ol>
        <div style={{ marginTop: '15px', padding: '10px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <strong>🔒 Security Note:</strong> Without your GitHub token, no one can save changes. 
          The token is stored only in your browser's localStorage and never exposed publicly.
        </div>
      </div>
    </div>
  );
}
