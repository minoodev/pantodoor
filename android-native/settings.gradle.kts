pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // Iranian Ad SDK Maven repositories (uncomment when enabling Tapsell / Adivery)
        // maven { url = uri("https://maven.myket.ir") }
        // maven { url = uri("https://jitpack.io") }
    }
}

rootProject.name = "PantomDoor"
include(":app")
