import { FileSystemMCP } from "./servers/filesystem";

async function test() {
  const fs = new FileSystemMCP("./test-workspace");

  // Test create
  await fs.createFile("test.txt", "Hello DevOracle!");
  console.log("✅ File created");

  // Test read
  const content = await fs.readFile("test.txt");
  console.log("✅ File read:", content);

  // Test list
  const files = await fs.listFiles(".");
  console.log("✅ Files listed:", files);
}

test().catch(console.error);
