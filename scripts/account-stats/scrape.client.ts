import { onCommitFiberRoot } from "bippy";

let fiberDataResolver = null;

window.getFiberData = () => {
  return new Promise((resolve) => {
    fiberDataResolver = resolve;
  });
};

onCommitFiberRoot((root) => {
  const fiberData = {
    type: root.type?.name || root.type || 'unknown',
    props: root.memoizedProps,
    hasChildren: !!root.child,
    childCount: countChildren(root),
    timestamp: Date.now()
  };
  
  if (fiberDataResolver) {
    fiberDataResolver(fiberData);
    fiberDataResolver = null;
  }
});

function countChildren(fiber) {
  let count = 0;
  let child = fiber.child;
  while (child) {
    count++;
    child = child.sibling;
  }
  return count;
}
