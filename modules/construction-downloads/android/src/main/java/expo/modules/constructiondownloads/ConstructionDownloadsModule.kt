package expo.modules.constructiondownloads

import android.content.ContentValues
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

class ConstructionDownloadsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ConstructionDownloads")

    AsyncFunction("saveWorkbook") { source: String, filename: String ->
      val context = requireNotNull(appContext.reactContext)
      require(Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q)
      require(filename.matches(Regex("[A-Za-z0-9_-]{1,120}\\.xlsx")))
      val uri = Uri.parse(source)
      require(uri.scheme == "file")
      val file = File(requireNotNull(uri.path)).canonicalFile
      val reportCache = File(context.cacheDir, "construction-exports").canonicalFile
      require(file.parentFile == reportCache && file.isFile)

      val values = ContentValues().apply {
        put(MediaStore.MediaColumns.DISPLAY_NAME, filename)
        put(MediaStore.MediaColumns.MIME_TYPE, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        put(MediaStore.MediaColumns.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/Construction Saathi")
        put(MediaStore.MediaColumns.IS_PENDING, 1)
      }
      val resolver = context.contentResolver
      val target = checkNotNull(resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values))
      var published = false
      try {
        checkNotNull(resolver.openOutputStream(target, "w")).use { output ->
          file.inputStream().use { input -> input.copyTo(output) }
        }
        val completed = ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }
        check(resolver.update(target, completed, null, null) == 1)
        published = true
        target.toString()
      } finally {
        if (!published) runCatching { resolver.delete(target, null, null) }
      }
    }
  }
}
