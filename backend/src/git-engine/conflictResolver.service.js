class ConflictResolverService {
  detectConflicts(
    sourceFiles,
    targetFiles
  ) {
    const conflicts = [];

    sourceFiles.forEach(
      (sourceFile) => {
        const targetFile =
          targetFiles.find(
            (file) =>
              file.filename ===
              sourceFile.filename
          );

        // Same file exists
        if (targetFile) {
          // Different content
          if (
            targetFile.content !==
            sourceFile.content
          ) {
            conflicts.push({
              filename:
                sourceFile.filename,

              sourceContent:
                sourceFile.content,

              targetContent:
                targetFile.content,

              message:
                "Merge conflict detected",
            });
          }
        }
      }
    );

    return conflicts;
  }
}

module.exports =
  new ConflictResolverService();