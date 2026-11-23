import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Release-Signatur aus keystore.properties (Projekt-Root, nie ins Repo).
// Fehlt die Datei, signiert auch der Release-Build mit dem Debug-Keystore.
val keystorePropsFile = rootProject.file("keystore.properties")
val keystoreProps = Properties().apply {
    if (keystorePropsFile.exists()) load(FileInputStream(keystorePropsFile))
}

android {
    namespace = "de.selfcoder.selfbike"
    compileSdk = 35
    defaultConfig {
        applicationId = "de.selfcoder.selfbike"
        minSdk = 26
        targetSdk = 34
        // versionCode MUSS bei jedem Release steigen.
        versionCode = 1
        versionName = "1.0.0"
        // Startseite der App = die SelfBike-Webseite (Updates kommen automatisch über die Seite)
        buildConfigField("String", "START_URL", "\"https://bike.selfcoder.de/\"")
    }
    signingConfigs {
        create("self") {
            storeFile = rootProject.file("../debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
            enableV1Signing = true
            enableV2Signing = true
        }
        if (keystorePropsFile.exists()) {
            create("release") {
                storeFile = file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
                enableV1Signing = true
                enableV2Signing = true
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("self")
        }
        debug {
            signingConfig = signingConfigs.getByName("self")
        }
    }
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { buildConfig = true }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
