// Type과 Scope 라벨을 판단하고, 기존 라벨을 보존하면서 필요한 라벨만 추가한다.
// .github/workflows/labeler.yml에서 actions/github-script로 실행한다

const TYPES = ["init", "feat", "fix", "refactor", "chore"];
const SCOPE_PATHS = {
  client: "apps/client/",
  admin: "apps/admin/",
  server: "apps/server/",
  packages: "packages/",
};

// 대소문자는 구분하지 않는다
function parseType(text = "") {
  const match = text.match(/^\s*\[?\s*([a-z]+)\s*[\]:(/]/i);
  const type = match?.[1].toLowerCase();
  return TYPES.includes(type) ? type : null;
}

// PR과 연결된 Issue 제목을 가져온다
async function getLinkedIssueTitles(github, context, prNumber) {
  try {
    const { repository } = await github.graphql(
      `query ($owner: String!, $repo: String!, $number: Int!) {
        repository(owner: $owner, name: $repo) {
          pullRequest(number: $number) {
            closingIssuesReferences(first: 10) {
              nodes { title }
            }
          }
        }
      }`,
      { ...context.repo, number: prNumber },
    );
    return repository.pullRequest.closingIssuesReferences.nodes.map(
      (issue) => issue.title,
    );
  } catch {
    // 조회에 실패하면 다음 기준으로 넘어간다
    return [];
  }
}

// 결정 순서: 연결된 Issue 제목 → PR 제목 → 브랜치명
async function resolvePullRequestType(github, context, pr) {
  const issueTitles = await getLinkedIssueTitles(github, context, pr.number);
  for (const title of issueTitles) {
    const type = parseType(title);
    if (type) {
      return type;
    }
  }

  return parseType(pr.title) ?? parseType(pr.head.ref);
}

async function resolvePullRequestScopes(github, context, prNumber) {
  // 첫 페이지만 보면 뒤쪽 파일에 해당하는 Scope를 놓칠 수 있다.
  const files = await github.paginate(github.rest.pulls.listFiles, {
    ...context.repo,
    pull_number: prNumber,
    per_page: 100,
  });
  return Object.entries(SCOPE_PATHS)
    .filter(([, path]) =>
      files.some(({ filename }) => filename.startsWith(path)),
    )
    .map(([scope]) => scope);
}

module.exports = async ({ github, context, core }) => {
  const pr = context.payload.pull_request;
  const target = pr ?? context.payload.issue;
  // opened 당시의 payload 대신 현재 라벨을 확인해 실행 대기 중의 사용자 변경을 보존한다.
  // 조회 실패는 전파한다. 실패를 빈 목록으로 취급하면 Type 라벨을 중복 추가할 수 있다.
  const labels = await github.paginate(github.rest.issues.listLabelsOnIssue, {
    ...context.repo,
    issue_number: target.number,
    per_page: 100,
  });
  const existingLabels = new Set(labels.map(({ name }) => name.toLowerCase()));
  const labelsToAdd = [];
  if (TYPES.some((type) => existingLabels.has(type))) {
    core.info("이미 Type 라벨이 있어 Type 판단을 건너뛰어요.");
  } else {
    const type = pr
      ? await resolvePullRequestType(github, context, pr)
      : parseType(target.title);
    if (type) {
      labelsToAdd.push(type);
    } else {
      core.info("Type을 찾지 못해 Type 라벨을 달지 않아요.");
    }
  }

  // 기존 Type이 있거나 Type을 찾지 못해도 PR의 Scope 판단은 계속한다.
  if (pr) {
    const scopes = await resolvePullRequestScopes(github, context, pr.number);
    labelsToAdd.push(...scopes.filter((scope) => !existingLabels.has(scope)));
  }

  if (!labelsToAdd.length) {
    core.info("추가할 라벨이 없어요.");
    return;
  }

  await github.rest.issues.addLabels({
    ...context.repo,
    issue_number: target.number,
    labels: labelsToAdd,
  });
  core.info(`'${labelsToAdd.join(", ")}' 라벨을 달았어요.`);
};
