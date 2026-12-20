package apiversions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatRuntimeException;

import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ApplicationListener;

class ApplicationTest {

    private static final String[] LOOPBACK = {"--server.address=127.0.0.1", "--server.port=0"};

    // Covers JAVA-04: a loopback address starts the app.
    @Test
    void loopbackAddressStartsTheApp() {
        try (var context = Application.launch(LOOPBACK).orElseThrow()) {
            assertThat(context.isRunning()).isTrue();
        }
    }

    // Covers JAVA-04 and REQ-003 AC-2: a failure other than the loopback refusal reaches the caller.
    @Test
    void otherStartFailureIsRethrown() {
        var badSource = "--spring.main.sources=" + badname.versions.v01.UsersController.class.getName();

        assertThatRuntimeException()
                .isThrownBy(() -> Application.start(new String[] {LOOPBACK[0], LOOPBACK[1], badSource}))
                .withStackTraceContaining("badname.versions.v01");
    }

    // Covers JAVA-04: main returns once the app runs on a loopback address.
    @Test
    void mainStartsTheAppOnALoopbackAddress() {
        StopWhenReady.stopped = false;

        Application.main(new String[] {LOOPBACK[0], LOOPBACK[1], "--spring.main.sources=" + StopWhenReady.class.getName()});

        assertThat(StopWhenReady.stopped).isTrue();
    }

    /** Closes the context that main started once it is ready, so the test leaves no server behind. */
    static class StopWhenReady implements ApplicationListener<ApplicationReadyEvent> {

        static volatile boolean stopped;

        @Override
        public void onApplicationEvent(ApplicationReadyEvent event) {
            event.getApplicationContext().close();
            stopped = true;
        }
    }

    // Covers JAVA-04: main exits the process with status 2 on a refused address.
    @Test
    void mainExitsWith2OnAWildcardAddress() throws Exception {
        var command = List.of(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", System.getProperty("java.class.path"), Application.class.getName(),
                "--server.address=0.0.0.0", "--server.port=0");

        var process = new ProcessBuilder(command)
                .redirectErrorStream(true)
                .redirectOutput(ProcessBuilder.Redirect.DISCARD)
                .start();
        try {
            assertThat(process.waitFor(60, TimeUnit.SECONDS)).isTrue();
            assertThat(process.exitValue()).isEqualTo(2);
        } finally {
            process.destroyForcibly();
        }
    }
}
