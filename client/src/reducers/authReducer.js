import {
    REGISTER_SUCCESS,
    LOGIN_SUCCESS,
    REGISTER_FAIL,
    LOGIN_FAIL,
    AUTH_ERROR,
    USER_LOADED,
    LOGOUT_SUCCESS
} from "../actions/types";

const initialState = {
    token: localStorage.getItem("token"),
    checking: Boolean(localStorage.getItem("token")),
    isAuthenticated: false,
    currentUser: null
}
// reducer to handle auth Actions
export default (state = initialState, action) => {

    switch (action.type) {
        case REGISTER_SUCCESS:
        case LOGIN_SUCCESS:
            localStorage.setItem("token", action.payload.token)
            return {
                ...state,
                checking: false,
                token: action.payload.token,
                currentUser: { _id: action.payload._id, email: action.payload.email, firstname: action.payload.firstname, lastname: action.payload.lastname },
                isAuthenticated: true
            };
        case REGISTER_FAIL:
        case LOGIN_FAIL:
        case AUTH_ERROR:
        case LOGOUT_SUCCESS:
            localStorage.removeItem("token")
            return {
                ...state,
                checking: false,
                token: null,
                isAuthenticated: false,
                currentUser: null
            }
        case USER_LOADED:
            return {
                ...state,
                checking: false,
                isAuthenticated: true,
                currentUser: action.payload
            }
        default:
            return state
    }
}

