# Keep kotlinx serialization models for offline word bank
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keep,includedescriptorclasses class ir.blpsoft.pantomdoor.data.**$$serializer { *; }
-keepclassmembers class ir.blpsoft.pantomdoor.data.** {
    *** Companion;
}
