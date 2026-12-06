import { createSampleTree, invertTreeCopying, invertTreeInPlace } from '../src/btree';
import { BTNode } from '../src/types';

function makeNode(value: string, left: BTNode | null = null, right: BTNode | null = null): BTNode {
  return { value, left, right, index: 0, nodeId: value }; 
}

describe('binary tree utilities', () => {
  const original = makeNode(
    'root',
    makeNode('left', null, makeNode('left-right')),
    makeNode('right')
  );

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('invertTreeCopying returns a mirrored copy without mutating the source', () => {
    const mirrored = invertTreeCopying(original);

    expect(original.left?.value).toBe('left');
    expect(original.right?.value).toBe('right');
    expect(mirrored).not.toBe(original);
    expect(mirrored.left?.value).toBe('right');
    expect(mirrored.right?.value).toBe('left');
    expect(mirrored.right?.right?.value).toBe('left-right');
  });

  test('invertTreeInPlace mutates and returns the mirrored tree', () => {
    const node = makeNode('a', makeNode('b'), makeNode('c'));

    const result = invertTreeInPlace(node);

    expect(result).toBe(node);
    expect(node.left?.value).toBe('c');
    expect(node.right?.value).toBe('b');
  });

  test('createSampleTree builds a depth-limited tree from the API response', async () => {
    const response = {
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        value: 'root',
        nodeId: 'root-id',
        left: {
          value: 'left',
          nodeId: 'left-id',
          left: { value: 'too-deep', nodeId: 'deep-id' },
        },
      }),
    } as unknown as Response;

    global.fetch = jest.fn().mockResolvedValue(response);

    const tree = await createSampleTree(2);

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3005/api/btree/nested');
    expect(tree.value).toBe('root');
    expect(tree.nodeId).toBe('root-id');
    expect(tree.index).toBe(1);
    expect(tree.left?.value).toBe('left');
    expect(tree.left?.left).toBeUndefined();
  });

  test('createSampleTree rejects unsuccessful API responses', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
    } as Response);

    await expect(createSampleTree(3)).rejects.toThrow('HTTP error! status: 503');
  });
});
