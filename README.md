# B-Tree Viewer / Inverter

## UI functionality

The UI is an interactive binary-tree workspace. It loads a nested tree from the backend, renders every node with its value and identifier, and lets the user mutate or inspect the tree through controls attached to each node.

- The selected node is highlighted.
- **+L** adds or creates a new left child.
- **+R** adds or creates a new right child.
- **XL** removes the selected node's left child.
- **XR** removes the selected node's right child.
- When a child is deleted, the backend promotes a sole remaining descendant or reconnects both left and right subtrees when both are present.
- Node values and indexes can be edited and the refreshed tree is displayed again.
- API validation and server errors are shown to the user instead of silently refreshing the view.

## UI scenarios

![B-Tree Viewer screenshot](docs/btree-viewer.svg)

The screenshot shows a binary tree with `AA7CE2` as the root:

- **Root node:** `AA7CE2` is the selected/highlighted root. Use `+L` or `+R` to add a child; use `XL` or `XR` to delete the left or right child.
- **Left branch:** `BFEF07` is the root's left child. It has two children, and is also shown in a selected state in this example.
- **Right branch:** `7D706C` is the root's right child and contains a left child (`8A83FA`) and a right placeholder.
- **New-node placeholders:** leaf nodes labeled `NEW` illustrate positions where a left or right child can be added.
- **Leaf controls:** each leaf exposes `+L` and `+R`; the corresponding child is created or inserted after the operation succeeds.
- **Deletion behavior:** `XL` or `XR` removes the child on that side. A leaf is removed directly, a node with one child promotes that child, and a node with two children reconnects both subtrees according to the backend rules.
- **Editing behavior:** selecting a value field allows it to be changed through the update-node operation, after which the tree can be refreshed.

## Backend APIs

The UI expects a JSON API on the backend. The default local base URL is `http://localhost:3005`; set `PORT` on the backend to change it.

| Method | Endpoint | UI use |
|---|---|---|
| `GET` | `/api/btree/nested?rootId=<id>` | Loads the complete tree below `rootId` in a nested, UI-ready shape containing `value`, `nodeId`, `index`, `left`, and `right`. It defaults to `node_49` when `rootId` is omitted and returns `404` if the root is not found. |
| `GET` | `/api/btree/tree` | Loads the root node and its immediate children for a shallow overview. This is useful for displaying the root-level structure but does not provide the recursive nested tree. |
| `GET` | `/api/btree/node/:nodeId` | Loads one node's properties and its immediate outgoing child relationships. Used for node details and relationship inspection. |
| `PUT` | `/api/btree/node/:nodeId/update` | Updates a node's `value`, `index`, or both. The request body is JSON, for example `{"value":"Updated value","index":1}`. The UI refreshes the affected tree after success. |
| `POST` | `/api/btree/node/create` | Inserts an intermediate or child node into an existing parent-child relationship. Send `parentId`, `childId`, optional `intermediateId`, `value`, and `index`. The API supports `LEFT`, `RIGHT`, and `PARENT_OF` relationships. |
| `POST` | `/api/btree/:parentId/delete-child` | Deletes the immediate left or right child specified by JSON such as `{"side":"left"}` or `{"side":"right"}`. The response identifies `parentId`, `side`, and `childId`; invalid sides or missing relationships return an error. |
| `POST` | `/api/btree/create-sample` | Requests creation of a sample tree. It is currently a placeholder and must not be treated as functional until the backend implementation is completed. |

After a successful mutation, the UI should reload the nested tree and show API validation or server errors to the user.

## Local setup

Start the backend on port `3005` and run the UI against `http://localhost:3005` unless `PORT` is changed. Configure the frontend origin and the Neo4j connection variables used by the backend:

- `NEO4J_URI`
- `NEO4J_USER`
- `NEO4J_PASSWORD`
