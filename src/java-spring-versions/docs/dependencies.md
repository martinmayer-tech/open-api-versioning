# Dependencies - java-spring-versions

## Component dependencies

None. The component calls no other component and no component calls it.

## Runtime libraries

- `spring-boot-starter-webmvc` from Spring Boot 4.2.0. It brings Spring Framework 7.1.0, Spring MVC, embedded Tomcat, and Jackson.
- Spring Framework 7 supplies the API versioning that `VersionedHandlerMapping` builds on (ADR-0015).

## Development libraries

- `spring-boot-starter-webmvc-test` from Spring Boot 4.2.0. It brings JUnit Jupiter, AssertJ, and MockMvc.
- JaCoCo 0.8.16 through `jacoco-maven-plugin`. It measures line coverage and fails `./mvnw verify` below 90%.
- Maven 3.10.2 through the Maven Wrapper. `distributionSha256Sum` pins the download.

## Notes

The Spring Boot parent POM manages every library version. `maven-enforcer-plugin` fails the build on a JDK older than 25. CI scans the Maven dependency tree with OSV-Scanner on each change and every week (ADR-0017). `pom.xml` overrides `tomcat.version` to 11.0.30, the newest Tomcat 11 patch. Both CI jobs run on `ubuntu-26.04` and check Java 25 (ADR-0035).
