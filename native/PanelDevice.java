package com.panel.reader;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import androidx.core.view.WindowCompat;
import android.view.HapticFeedbackConstants;
@CapacitorPlugin(name="PanelDevice")
public class PanelDevice extends Plugin {
 @PluginMethod public void apply(PluginCall call){getActivity().runOnUiThread(()->{try{boolean light=call.getBoolean("light",false);android.view.Window w=getActivity().getWindow();WindowCompat.getInsetsController(w,w.getDecorView()).setAppearanceLightStatusBars(light);WindowCompat.getInsetsController(w,w.getDecorView()).setAppearanceLightNavigationBars(light);call.resolve();}catch(Exception e){call.reject(e.toString());}});}
 @PluginMethod public void tick(PluginCall call){getActivity().runOnUiThread(()->{getActivity().getWindow().getDecorView().performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK);call.resolve();});}
}
