package apiversions;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.Pattern;
import org.apache.catalina.util.ServerInfo;
import org.junit.jupiter.api.Test;

class BuildTest {

    private static final Path WORKFLOW = Path.of("../../.github/workflows/java-spring-versions.yml");

    // Covers REQ-003 AC-1.
    @Test
    void tomcatIsPatched() {
        var parts = ServerInfo.getServerNumber().split("\\.");

        assertThat(Integer.parseInt(parts[0])).isEqualTo(11);
        assertThat(Integer.parseInt(parts[1])).isZero();
        assertThat(Integer.parseInt(parts[2])).isGreaterThanOrEqualTo(30);
    }

    // Covers REQ-003 AC-2.
    @Test
    void workflowIsPinnedAndScheduled() throws Exception {
        var workflow = Files.readString(WORKFLOW);

        assertThat(Pattern.compile("runs-on: ubuntu-26\\.04").matcher(workflow).results().count()).isEqualTo(2);
        assertThat(workflow).doesNotContain("ubuntu-latest");
        assertThat(workflow).contains("cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}");
        assertThat(workflow).containsPattern("schedule:\\s+- cron: '[0-9]+ [0-9]+ \\* \\* [0-6]'");
        assertThat(workflow).contains("grep -Eq 'version \"25(\\.|\")'");
        assertThat(workflow).contains("osv-scanner-action");
    }

    // Covers REQ-003 AC-2.
    @Test
    void everyActionPinsAShaWithAnExactRelease() throws Exception {
        var uses = Files.readAllLines(WORKFLOW).stream().filter(line -> line.contains("uses:")).toList();

        assertThat(uses).isNotEmpty();
        assertThat(uses).allMatch(line -> line.matches(".*@[0-9a-f]{40} # v[0-9]+\\.[0-9]+\\.[0-9]+$"));
    }

    // Covers REQ-004 AC-1 of 0000041 (JAVA-07): push and pull_request trigger on main only.
    @Test
    void workflowTriggersOnMainOnly() throws Exception {
        var workflow = Files.readString(WORKFLOW);

        assertThat(workflow).containsPattern("pull_request:\\s+branches: \\[ main \\]\\n");
        assertThat(workflow).containsPattern("push:\\s+branches: \\[ main \\]\\n");
        assertThat(Pattern.compile("branches:").matcher(workflow).results().count()).isEqualTo(2);
        assertThat(workflow).doesNotContain("master");
    }
}
