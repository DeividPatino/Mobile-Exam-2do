package io.ionic.starter.chat;

import com.google.firebase.firestore.DocumentSnapshot;

public class Message {
  public String from; public String text;
  public static Message fromDoc(DocumentSnapshot d) {
    Message m = new Message();
    m.from = d.getString("from");
    m.text = d.getString("text");
    return m;
  }
}
