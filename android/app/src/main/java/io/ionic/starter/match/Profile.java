package io.ionic.starter.match;

import com.google.firebase.firestore.DocumentSnapshot;

public class Profile {
  public String id;
  public String name;
  public Long age;
  public String photoUrl;

  public static Profile fromDoc(DocumentSnapshot d) {
    Profile p = new Profile();
    p.id = d.getId();
    p.name = d.getString("firstName");
    p.age = d.getLong("age");
    p.photoUrl = d.getString("avatarUrl");
    return p;
  }
}
