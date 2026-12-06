import {
  createNode,
  updateNodeById,
  updateNodeByIndex,
  batchUpdateNodes,
  fetchNodeById,
  saveTree,
  deleteChildRelationship,
  fetchTree,
  createStandaloneNode,
} from '../src/services/treeApi';

function mockJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: 'OK',
    text: jest.fn().mockResolvedValue(typeof body === 'string' ? body : JSON.stringify(body)),
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('treeApi', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('createNode sends the expected payload and returns the created node', async () => {
    const body = { success: true, node: { nodeId: 'middle', value: 'new' } };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse(body));

    await expect(createNode({
      parentId: 'parent',
      childId: 'child',
      middleId: 'middle',
      position: 'left',
    })).resolves.toEqual(body);

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3005/api/btree/node/create',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          parentId: 'parent',
          childId: 'child',
          middleId: 'middle',
          position: 'left',
          value: 'new',
        }),
      })
    );
  });

  test('createNode validates required identifiers and position', async () => {
    await expect(createNode({ parentId: '', childId: 'child', middleId: 'middle', position: 'left' }))
      .rejects.toThrow('parentId is required');
    await expect(createNode({ parentId: 'parent', childId: '', middleId: 'middle', position: 'left' }))
      .rejects.toThrow('childId is required');
    await expect(createNode({ parentId: 'parent', childId: 'child', middleId: '', position: 'left' }))
      .rejects.toThrow('middleId is required');
  });

  test('updateNodeById sends a PUT request', async () => {
    const body = { success: true, node: { nodeId: 'n1', value: 'updated' } };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse(body));

    await expect(updateNodeById('n1', 'updated')).resolves.toEqual(body);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3005/api/btree/node/n1/update',
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ value: 'updated' }),
      })
    );
  });

  test('updateNodeByIndex sends root, index, and value', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse({ success: true, node: {} }));

    await updateNodeByIndex('root', 3, 'blue');

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3005/api/btree/update-by-index',
      expect.objectContaining({
        body: JSON.stringify({ rootNodeId: 'root', targetIndex: 3, newValue: 'blue' }),
      })
    );
  });

  test('batchUpdateNodes sends updates and returns the response', async () => {
    const body = { success: true, updatedCount: 2 };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse(body));

    await expect(batchUpdateNodes([
      { nodeId: 'n1', value: 'a' },
      { nodeId: 'n2', value: 'b' },
    ])).resolves.toEqual(body);
  });

  test('fetchNodeById retrieves a node', async () => {
    const node = { nodeId: 'n1', value: 'root' };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse(node));

    await expect(fetchNodeById('n1')).resolves.toEqual(node);
  });

  test('saveTree posts the complete tree', async () => {
    const root = { nodeId: 'root', value: 'A' };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse({ success: true, tree: root }));

    await expect(saveTree(root)).resolves.toEqual({ success: true, tree: root });
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3005/api/btree/save',
      expect.objectContaining({ body: JSON.stringify({ tree: root }) })
    );
  });

  test('deleteChildRelationship validates input and deletes a side', async () => {
    await expect(deleteChildRelationship('', 'left')).rejects.toThrow('parentId is required');

    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse({ success: true, childId: 'c1' }));

    await expect(deleteChildRelationship('p1', 'right')).resolves.toEqual({ success: true, childId: 'c1' });
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3005/api/btree/p1/delete-child',
      expect.objectContaining({ body: JSON.stringify({ side: 'right' }) })
    );
  });

  test('fetchTree gets the canonical nested tree', async () => {
    const body = { success: true, tree: { nodeId: 'root', value: 'A' } };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse(body));

    await expect(fetchTree()).resolves.toEqual(body);
  });

  test('createStandaloneNode creates a node and requires a nodeId', async () => {
    const body = { success: true, node: { nodeId: 'standalone', value: 'new' } };
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse(body));

    await expect(createStandaloneNode({ value: 'new' })).resolves.toEqual(body);

    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse({ success: true, node: { value: 'bad' } }));
    await expect(createStandaloneNode({ value: 'bad' })).rejects.toThrow('did not return a nodeId');
  });

  test('service methods throw on unsuccessful HTTP responses', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockJsonResponse('failure', 500));

    await expect(updateNodeById('n1', 'value')).rejects.toThrow('HTTP 500');
  });
});
