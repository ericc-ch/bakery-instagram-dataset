import { onCommitFiberRoot } from "bippy";

onCommitFiberRoot((root) => {
  console.log("root ready to commit", root);
});
