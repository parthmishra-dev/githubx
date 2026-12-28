require("./src/config/env");

const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");

const { startServer } = require("./src/app");
const { initRepo } = require("./src/git-engine/init.service");
const { addRepo } = require("./src/git-engine/add.service");
const { commitRepo } = require("./src/git-engine/commit.service");
const { pushRepo } = require("./src/git-engine/push.service");
const { pullRepo } = require("./src/git-engine/pull.service");
const { revertRepo } = require("./src/git-engine/revert.service");

yargs(hideBin(process.argv))
  .command("start", "Start backend server", {}, startServer)
  .command("init", "Initialize repository", {}, initRepo)
  .command(
    "add <file>",
    "Add file to staging area",
    (cli) => {
      cli.positional("file", {
        describe: "File name",
        type: "string",
      });
    },
    (argv) => addRepo(argv.file)
  )
  .command(
    "commit <message>",
    "Commit staged files",
    (cli) => {
      cli.positional("message", {
        describe: "Commit message",
        type: "string",
      });
    },
    (argv) => commitRepo(argv.message)
  )
  .command("push", "Push commits", {}, pushRepo)
  .command("pull", "Pull commits", {}, pullRepo)
  .command(
    "revert <commitID>",
    "Revert to commit",
    (cli) => {
      cli.positional("commitID", {
        describe: "Commit ID",
        type: "string",
      });
    },
    (argv) => revertRepo(argv.commitID)
  )
  .demandCommand(1, "Please enter valid command")
  .help()
  .argv;
