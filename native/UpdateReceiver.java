package com.panel.reader;
import android.content.*;
import android.content.pm.PackageInstaller;
import android.widget.Toast;
public class UpdateReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        int status=intent.getIntExtra(PackageInstaller.EXTRA_STATUS,PackageInstaller.STATUS_FAILURE);
        if(status==PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm=intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if(confirm!=null) { confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); try { context.startActivity(confirm); } catch(Exception e) { Toast.makeText(context,"Open PANEL and retry installation: "+e.getMessage(),Toast.LENGTH_LONG).show(); } }
        } else if(status!=PackageInstaller.STATUS_SUCCESS) {
            String message=intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
            Toast.makeText(context,"PANEL install failed ("+status+"): "+message,Toast.LENGTH_LONG).show();
        }
    }
}
