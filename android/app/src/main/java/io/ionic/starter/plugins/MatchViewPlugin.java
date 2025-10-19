package io.ionic.starter.plugins;

import android.content.Intent;
import android.app.Activity;
import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.PluginMethod;
import io.ionic.starter.chat.ChatActivity;
import io.ionic.starter.match.MatchActivity;

@CapacitorPlugin(name = "MatchView")
public class MatchViewPlugin extends Plugin {

  @PluginMethod
  public void open(PluginCall call) {
    Activity activity = getActivity();
    Context ctx = getContext();
    Intent i = new Intent(activity != null ? activity : ctx, MatchActivity.class);
    if (activity != null) {
      activity.startActivity(i);
    } else {
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      ctx.startActivity(i);
    }
    call.resolve();
  }

  @PluginMethod
  public void openChat(PluginCall call) {
    String peerId = call.getString("peerId", "");
    String peerName = call.getString("peerName", "");
    String peerAvatarUrl = call.getString("peerAvatarUrl", "");
    Activity activity = getActivity();
    Context ctx = getContext();
    Intent i = new Intent(activity != null ? activity : ctx, ChatActivity.class);
    i.putExtra("peerId", peerId);
    i.putExtra("peerName", peerName);
    i.putExtra("peerAvatarUrl", peerAvatarUrl);
    if (activity != null) {
      activity.startActivity(i);
    } else {
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      ctx.startActivity(i);
    }

    call.resolve();
  }
}
