package io.ionic.starter.plugins;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.PluginMethod;
import io.ionic.starter.chat.ChatActivity;
import io.ionic.starter.match.MatchActivity;

@CapacitorPlugin(name = "MatchView")
public class MatchViewPlugin extends Plugin {

  @PluginMethod
  public void open(PluginCall call) {
    Intent i = new Intent(getContext(), MatchActivity.class);
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    getContext().startActivity(i);
    call.resolve();
  }

  @PluginMethod
  public void openChat(PluginCall call) {
    String peerId = call.getString("peerId", "");
    String peerName = call.getString("peerName", "");
    String peerAvatarUrl = call.getString("peerAvatarUrl", "");
    Intent i = new Intent(getContext(), ChatActivity.class);
    i.putExtra("peerId", peerId);
    i.putExtra("peerName", peerName);
    i.putExtra("peerAvatarUrl", peerAvatarUrl);
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    getContext().startActivity(i);
    call.resolve();
  }
}
