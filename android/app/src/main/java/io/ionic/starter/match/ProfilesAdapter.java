package io.ionic.starter.match;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.bumptech.glide.Glide;
import java.util.List;
import io.ionic.starter.R;

public class ProfilesAdapter extends RecyclerView.Adapter<ProfilesAdapter.VH> {
  private List<Profile> items;
  public ProfilesAdapter(List<Profile> items) { this.items = items; }
  public List<Profile> getItems() { return items; }
  public void setItems(List<Profile> newItems){ this.items = newItems; }

  @NonNull
  @Override public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
    View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_profile_card, parent, false);
    return new VH(v);
  }

  @Override public void onBindViewHolder(@NonNull VH h, int pos) {
    Profile p = items.get(pos);
    h.txtNameAge.setText(p.name + (p.age != null ? " · " + p.age : ""));
    Glide.with(h.img.getContext()).load(p.photoUrl).into(h.img);
  }

  @Override public int getItemCount() { return items != null ? items.size() : 0; }

  static class VH extends RecyclerView.ViewHolder{
    ImageView img; TextView txtNameAge;
    VH(View v){ super(v); img = v.findViewById(R.id.imgPhoto); txtNameAge = v.findViewById(R.id.txtNameAge); }
  }
}
