"use strict";

let endpoint01 = "https://3po2i8p03m.execute-api.us-east-1.amazonaws.com/default/project5bose";
/* --- SHARED LOGIC --- */

const showView = (divId) => {
    $(".content-wrapper").hide();
    $(divId).show();
    $("html, body").animate({ scrollTop: "0px" });
};

const showAdminMenu = () => {
    if (localStorage.getItem("username") === "sally") {
        $("#nav-adminreport").show();
    } else {
        $("#nav-adminreport").hide();
    }
};

/* --- CONTROLLERS --- */

let loginController = () => {
    let username = $("#username").val();
    let password = $("#password").val();

    $("#login_message").html("");
    $("#login_message").removeClass("alert alert-danger alert-success text-center");

    if (username == "" || password == "") {
        $("#login_message").html("Username and password required.");
        $("#login_message").addClass("alert alert-danger text-center");
        return;
    }

    let the_serialized_data = $("#form-login").serialize();
    console.log(the_serialized_data);

    $.ajax({
        "url": endpoint01 + "/login",
        "method": "POST",
        "data": the_serialized_data,

        "success": (results) => {
            console.log(results);

            if (results && results.length > 0 && results[0]['lasttoken']) {
                localStorage.setItem("token", results[0]['lasttoken']);
                localStorage.setItem("username", username);

                $(".secured").show();
                showAdminMenu();
                taskListController();
                showView("#div-tasks");
            } else {
                $("#login_message").html("Wrong username or password entered.");
                $("#login_message").addClass("alert alert-danger text-center");
            }
        },

        "error": (data) => {
            console.log(data);
            $("#login_message").html("Login failed. Please try again.");
            $("#login_message").addClass("alert alert-danger text-center");
        }
    });
};

let taskListController = () => {
    let token = localStorage.getItem("token");
    
    $.ajax({
        "url": endpoint01 + "/tasks",
        "method": "GET",
        "data": { "token": token },
        "success": (results) => {
            let $tbody = $("#tasks_table tbody").html("");
            if (!results || results.length == 0) {
                $("#tasks_table").hide();
                $("#tasks_message").html("No tasks found").addClass("alert alert-info text-center").show();
                return;
            }
            $("#tasks_message").hide();
            $("#tasks_table").show();
            
            results.forEach(task => {
                let $row = $("<tr></tr>");
                $row.append(`<td>${task.taskname}</td>`);
                let $btnGroup = $("<td></td>");
                
                // View Button
                
                let $vBtn = $("<button class='btn btn-view btn-sm me-2'>View</button>").click(() => {
                    $("#viewtask_taskname").html(task.taskname);
                    $("#viewtask_tasknotes").html(task.tasknotes);
                    $("#viewtask_taskid").val(task.taskid);

                    // Attach delete handler for this task
                    $('#btnDeleteTask').off('click').on('click', function() {
                        deleteTask(task.taskid);
                    });
                    showView("#div-viewtask");
                });
                
                // Edit Button
                let $eBtn = $("<button class='btn btn-edit btn-sm'>Edit</button>").click(() => {
                    $("#edit_taskid").val(task.taskid);
                    $("#edit_taskname").val(task.taskname);
                    $("#edit_tasknotes").val(task.tasknotes);
                    showView("#div-edittask");
                });
                
                $btnGroup.append($vBtn).append($eBtn);
                $row.append($btnGroup);
                $tbody.append($row);
            });
        }
    });
};

let addTaskController = () => {
    $("#addtask_token").val(localStorage.getItem("token"));
    $.ajax({
        "url": endpoint01 + "/task",
        "method": "POST",
        "data": $("#form-addtask").serialize(),
        "success": () => {
            taskListController();
            showView("#div-tasks");
            $("#form-addtask")[0].reset();
        }
    });
};



let editTaskController = () => {
    $("#edit_token").val(localStorage.getItem("token"));
    $.ajax({
        "url": endpoint01 + "/task",
        "method": "PUT",
        "data": $("#form-edittask").serialize(),
        "success": () => {
            taskListController();
            showView("#div-tasks");
        }
    });

};



let deleteTask = (taskId) => {
    let token = localStorage.getItem("token");
    $.ajax({
        "url": `${endpoint01}/task?token=${token}&taskid=${taskId}`,
        "method": "DELETE",
        "success": () => {
            taskListController();
            showView("#div-tasks");
        }
    });

};



let adminReportController = () => {
    $.ajax({
        "url": endpoint01 + "/adminreport",
        "method": "GET",
        "data": { "token": localStorage.getItem("token") },
        "success": (results) => {
            console.log(results);
            console.log(results[0]);
            let $tbody = $("#adminreport_table tbody");
            $tbody.html("");
            let $userSelect = $("#adminreport_userselect");
            let usernames = [];
            // Collect unique usernames
            results.forEach(row => {
            if (usernames.indexOf(row['username']) == -1) {
                usernames.push(row['username']);
            }

            });
            // Populate dropdown
            $userSelect.html('<option value="all">All Users</option>');
            usernames.forEach(username => {
                $userSelect.append('<option value="' + username + '">' + username + '</option>');
            });

            // Function to render table rows based on selected user
            function renderRows(selectedUser) {
                $tbody.html("");
                results.forEach(row => {
                    if (selectedUser == "all" || row['username'] == selectedUser) {
                        let username = row['username'] ? row['username'] : '';
                        let taskname = row['taskname'] ? row['taskname'] : '';
                        let tasknotes = row['tasknotes'] ? row['tasknotes'] : '';
                        $tbody.append('<tr><td>' + username + '</td><td>' + taskname + '</td><td>' + tasknotes + '</td></tr>');
                    }
                });
            }
            // Initial render (all users)
            renderRows("all");
            // Change event for dropdown
            $userSelect.off('change');
            $userSelect.on('change', function() {
                renderRows($(this).val());
            });
        }
    });

};



let signUpController = () => {
    let username = $("#signup_username").val();
    let password = $("#signup_password").val();
    let fname = $("#signup_fname").val();
    let lname = $("#signup_lname").val();

    $("#signup_message").html("");
    $("#signup_message").removeClass("alert alert-danger alert-success text-center");

    if (username == "" || password == "" || fname == "" || lname == "") {
        $("#signup_message").html("All inputs are required.");
        $("#signup_message").addClass("alert alert-danger text-center");
        return;
    }

    $.ajax({
        "url": endpoint01 + "/signup",
        "method": "POST",
        "data": $("#form-signup").serialize(),
        "success": () => {
            $("#signup_message").html("Account created! You can now log in.").addClass("alert alert-success");
            setTimeout(() => showView("#div-login"), 2000);
        },
        "error": (xhr) => {
            let response = xhr.responseJSON;
            let message = "That username is already taken. Please choose another.";
            if (response && response['error'] && response['error'].toLowerCase().includes("username")) {
                message = "That username is already taken. Please choose another.";
            }
            $("#signup_message").html(message);
            $("#signup_message").addClass("alert alert-danger text-center");
        }
    });

};

/* --- INITIALIZATION --- */

$(document).ready(() => {
    if (localStorage.token) {
        $(".secured").show();
        showAdminMenu();
        taskListController();
        showView("#div-tasks");
    } else {
        showView("#div-login");
    }
    
    // Auth Events
    
$('#btnLogin').click(loginController);
$('#btnLogout, #link-logout').click(() => {
    localStorage.clear();
    window.location.reload();
});
$('#btnSignUp').click(() => showView("#div-signup"));
$('#btnSignUpSubmit').click(signUpController);
$('#btnSignUpCancel').click(() => showView("#div-login"));

// Navigation Events

$('#link-home, #btnCancel, #btnGoBack, #btnEditTaskCancel, #btnAdminReportBack').click(() => showView("#div-tasks"));
$('#link-addtask, #btnAddTask').click(() => showView("#div-addtask"));
$('#link-adminreport').click(() => {
    adminReportController();
    showView("#div-adminreport");
});

// Task Action Events
$('#btnSaveTask').click(addTaskController);
$('#btnEditTaskSave').click(editTaskController);

// Delete handler is now attached dynamically in View button click

// Print Event

$('#btnPrintTask').click(() => {
    let name = $("#viewtask_taskname").text();
    let notes = $("#viewtask_tasknotes").text();
    let win = window.open('', '', 'height=500,width=700');
    win.document.write(`<html><body><h2>Task: ${name}</h2><p>${notes}</p></body></html>`);
    win.document.close();
    win.print();
});

});