import React, { useState, useCallback, useRef } from "react";
import 'reactflow/dist/style.css';

import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "./App.css";

function App() {
  const [jsonInput, setJsonInput] = useState(`{
  "user": {
    "id": 1,
    "name": "John Doe",
    "address": {
      "city": "New York",
      "country": "USA"
    },
    "items": [
      {"name": "item1"},
      {"name": "item2"}
    ]
  }
}`);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState("light");
  const reactFlowWrapper = useRef(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const generateTree = useCallback(() => {
    try {
      const json = JSON.parse(jsonInput);
      setError("");
      const { nodes, edges } = buildTree(json);
      setNodes(nodes);
      setEdges(edges);
    } catch {
      setError("Invalid JSON format");
    }
  }, [jsonInput]);

  const buildTree = (obj, parentId = null, path = "$", depth = 0) => {
    let nodes = [];
    let edges = [];
    const id = `${path}`;
    const type =
      typeof obj === "object"
        ? Array.isArray(obj)
          ? "array"
          : "object"
        : "primitive";

    const color =
      type === "object"
        ? "#7B68EE"
        : type === "array"
        ? "#32CD32"
        : "#FFA500";

    nodes.push({
      id,
      data: { label: `${path.split(".").pop() || "root"}` },
      position: { x: depth * 150, y: nodes.length * 70 },
      style: {
        background: color,
        color: "#fff",
        borderRadius: 8,
        padding: 10,
      },
    });

    if (parentId)
      edges.push({ id: `e-${parentId}-${id}`, source: parentId, target: id });

    if (typeof obj === "object" && obj !== null) {
      Object.entries(obj).forEach(([key, value], i) => {
        const childPath =
          Array.isArray(obj) ? `${path}[${i}]` : `${path}.${key}`;
        const { nodes: childNodes, edges: childEdges } = buildTree(
          value,
          id,
          childPath,
          depth + 1
        );
        nodes = [...nodes, ...childNodes];
        edges = [...edges, ...childEdges];
      });
    } else {
      nodes.push({
        id: `${id}-value`,
        data: { label: String(obj) },
        position: { x: depth * 150 + 80, y: nodes.length * 70 + 30 },
        style: {
          background: "#FFA500",
          color: "#fff",
          borderRadius: 8,
          padding: 10,
        },
      });
      edges.push({
        id: `e-${id}-${id}-value`,
        source: id,
        target: `${id}-value`,
      });
    }
    return { nodes, edges };
  };

  const handleSearch = () => {
    const foundNode = nodes.find((n) => n.id === searchQuery);
    if (foundNode) {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === searchQuery
            ? { ...node, style: { ...node.style, border: "3px solid red" } }
            : { ...node, style: { ...node.style, border: "none" } }
        )
      );
      alert("Match found!");
    } else {
      alert("No match found!");
    }
  };

  const handleClear = () => {
    setJsonInput("");
    setNodes([]);
    setEdges([]);
    setSearchQuery("");
    setError("");
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <div className={`app ${theme}`}>
      <div className="header">
        <h2>JSON Tree Visualizer</h2>
        <button className="theme-btn" onClick={toggleTheme}>
          {theme === "light" ? "🌙 Dark" : "☀️ Light"}
        </button>
      </div>

      <div className="input-container">
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder="Paste or type JSON here..."
        ></textarea>
        <div className="buttons">
          <button onClick={generateTree}>Generate Tree</button>
          <button className="clear" onClick={handleClear}>
            Clear
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </div>

      <div className="search-bar">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Enter JSON path (e.g., $.user.address.city)"
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      <div className="reactflow-wrapper" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <MiniMap />
          <Controls />
          <Background />
        </ReactFlow>
      </div>
    </div>
  );
}

export default App;
