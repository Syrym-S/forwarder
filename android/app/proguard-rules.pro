# Capacitor ships consumer rules for plugin classes, annotations and callbacks.
# WebView invokes these methods by name from JavaScript, outside R8's call graph.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve useful locations for retracing production crashes with mapping.txt.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
