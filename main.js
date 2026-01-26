//HTTP REQUEST GETALL GETONE PUT POST DELETE
const URL_REQUEST = "http://localhost:3000/posts";

// Lấy ID lớn nhất từ posts
async function getMaxPostId() {
  try {
    let res = await fetch(URL_REQUEST);
    let posts = await res.json();
    if (posts.length === 0) return 0;
    let maxId = Math.max(...posts.map((post) => parseInt(post.id) || 0));
    return maxId;
  } catch (error) {
    console.log(error);
    return 0;
  }
}

async function GetData() {
  try {
    let res = await fetch(URL_REQUEST);
    let posts = await res.json();

    let body_of_table = document.getElementById("table-body");
    body_of_table.innerHTML = "";
    for (const post of posts) {
      // Áp dụng style gạch ngang cho posts đã xoá mềm
      let style = post.isDeleted
        ? "style='text-decoration: line-through; opacity: 0.6;'"
        : "";
      let deleteBtn = post.isDeleted
        ? `<input type='button' onclick='Restore(${post.id})' value='Restore'/>`
        : `<input type='button' onclick='Delete(${post.id})' value='Delete'/>`;

      body_of_table.innerHTML += `<tr ${style}>
                <td>${post.id}</td>
                <td>${post.title}</td>
                <td>${post.views}</td>
                <td>${deleteBtn}</td>
            </tr>`;
    }
  } catch (error) {
    console.log(error);
  }
}
// nếu id không tồn tại hoặc rỗng -> tạo mới với ID tự tăng
// id tồn tại thì sử dụng put
async function Save() {
  let id = document.getElementById("id_txt").value;
  let title = document.getElementById("title_txt").value;
  let views = document.getElementById("views_txt").value;

  let res;

  // Nếu ID rỗng -> tạo mới với ID tự tăng
  if (!id || id.trim() === "") {
    let maxId = await getMaxPostId();
    let newId = String(maxId + 1); // ID lưu dưới dạng chuỗi

    res = await fetch(URL_REQUEST, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: newId,
        title: title,
        views: views,
        isDeleted: false,
      }),
    });
  } else {
    // ID đã có -> kiểm tra và update
    let resAnItem = await fetch(URL_REQUEST + "/" + id);
    if (resAnItem.ok) {
      //ton tai roi - PUT
      res = await fetch(URL_REQUEST + "/" + id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: id,
          title: title,
          views: views,
          isDeleted: false,
        }),
      });
    } else {
      res = await fetch(URL_REQUEST, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: id,
          title: title,
          views: views,
          isDeleted: false,
        }),
      });
    }
  }

  if (!res.ok) {
    console.log("đã xảy ra lỗi");
  } else {
    document.getElementById("id_txt").value = "";
    document.getElementById("title_txt").value = "";
    document.getElementById("views_txt").value = "";
  }
  GetData();
  return false;
}
// Xoá mềm: đánh dấu isDeleted = true thay vì xoá hẳn
async function Delete(id) {
  try {
    // Lấy thông tin post hiện tại
    let getRes = await fetch(URL_REQUEST + "/" + id);
    let post = await getRes.json();

    // Cập nhật với isDeleted = true (xoá mềm)
    let res = await fetch(URL_REQUEST + "/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...post,
        isDeleted: true,
      }),
    });

    if (res.ok) {
      console.log("xóa thành công");
      GetData();
    }
  } catch (error) {
    console.log(error);
  }
}

async function Restore(id) {
  try {
    let getRes = await fetch(URL_REQUEST + "/" + id);
    let post = await getRes.json();

    let res = await fetch(URL_REQUEST + "/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...post,
        isDeleted: false,
      }),
    });

    if (res.ok) {
      console.log("Khôi phục thành công");
      GetData();
    }
  } catch (error) {
    console.log(error);
  }
}

// ========== COMMENTS CRUD ==========

const URL_COMMENTS = "http://localhost:3000/comments";

// Lấy ID lớn nhất từ comments
async function getMaxCommentId() {
  try {
    let res = await fetch(URL_COMMENTS);
    let comments = await res.json();
    if (comments.length === 0) return 0;
    let maxId = Math.max(...comments.map((c) => parseInt(c.id) || 0));
    return maxId;
  } catch (error) {
    console.log(error);
    return 0;
  }
}

async function GetComments() {
  try {
    let res = await fetch(URL_COMMENTS);
    let comments = await res.json();

    let body_of_table = document.getElementById("comments-table-body");
    body_of_table.innerHTML = "";
    for (const comment of comments) {
      body_of_table.innerHTML += `<tr>
                <td>${comment.id}</td>
                <td>${comment.text}</td>
                <td>${comment.postId}</td>
                <td><input type='button' onclick='DeleteComment(${comment.id})' value='Delete'/></td>
            </tr>`;
    }
  } catch (error) {
    console.log(error);
  }
}

// nếu id không tồn tại hoặc rỗng -> tạo mới với ID tự tăng
// id tồn tại thì sử dụng put
async function SaveComment() {
  let id = document.getElementById("comment_id_txt").value;
  let text = document.getElementById("comment_text_txt").value;
  let postId = document.getElementById("comment_postId_txt").value;

  let res;

  // Nếu ID rỗng -> tạo mới với ID tự tăng
  if (!id || id.trim() === "") {
    let maxId = await getMaxCommentId();
    let newId = String(maxId + 1); // ID lưu dưới dạng chuỗi

    res = await fetch(URL_COMMENTS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: newId,
        text: text,
        postId: postId,
      }),
    });
  } else {
    // ID đã có -> kiểm tra và update
    let resAnItem = await fetch(URL_COMMENTS + "/" + id);
    if (resAnItem.ok) {
      //ton tai roi - PUT
      res = await fetch(URL_COMMENTS + "/" + id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: id,
          text: text,
          postId: postId,
        }),
      });
    } else {
      res = await fetch(URL_COMMENTS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: id,
          text: text,
          postId: postId,
        }),
      });
    }
  }

  if (!res.ok) {
    console.log("đã xảy ra lỗi");
  } else {
    document.getElementById("comment_id_txt").value = "";
    document.getElementById("comment_text_txt").value = "";
    document.getElementById("comment_postId_txt").value = "";
  }
  GetComments();
  return false;
}

async function DeleteComment(id) {
  let res = await fetch(URL_COMMENTS + "/" + id, {
    method: "delete",
  });
  if (res.ok) {
    console.log("xóa thành công");
    GetComments();
  }
}

GetData();
GetComments();
