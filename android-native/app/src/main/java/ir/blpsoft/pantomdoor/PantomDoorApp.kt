package ir.blpsoft.pantomdoor

import android.app.Application
import ir.blpsoft.pantomdoor.core.AdManager
import ir.blpsoft.pantomdoor.core.NotificationHelper
import ir.blpsoft.pantomdoor.data.GameStorage

class PantomDoorApp : Application() {
    override fun onCreate() {
        super.onCreate()
        NotificationHelper.ensureChannel(this)
        val settings = GameStorage(this).loadSettings()
        AdManager.init(this, settings.ads)
    }
}
