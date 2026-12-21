package ir.blpsoft.pantomdoor.core

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters
import ir.blpsoft.pantomdoor.data.WordRepository

class ReminderWorker(
    context: Context,
    params: WorkerParameters
) : Worker(context, params) {

    override fun doWork(): Result {
        val repo = WordRepository(applicationContext)
        val daily = repo.getDailyWord()
        NotificationHelper.showNotification(
            context = applicationContext,
            title = "کلمه امروز در پانتوم دور",
            body = "می‌توانی «${daily.text}» را بدون حرف زدن اجرا کنی؟ امشب با جمع دوستان بازی کن!",
            notificationId = 2001
        )
        return Result.success()
    }
}
